package com.yiliao.service;

import com.yiliao.entity.Catalog;
import com.yiliao.config.Problem;
import static com.yiliao.config.Problem.*;
import static com.yiliao.entity.Catalog.*;
import java.util.*;
import java.math.BigDecimal;
import java.io.IOException;
import org.springframework.beans.factory.annotation.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@Service
@Transactional(rollbackFor=Exception.class)
public class CatalogService {
    @Autowired Map<String,com.yiliao.mapper.ResourceMapper> mappers;
    private com.yiliao.mapper.ResourceMapper mapper(Catalog c){
        return mappers.get(switch(c){
            case HOSPITAL -> "hospitalMapper";
            case DEPARTMENT -> "departmentMapper";
            case DOCTOR -> "doctorMapper";
            case COMPANY -> "companyMapper";
            case COMPANY_POLICY -> "policyMapper";
            case CITY -> "cityMapper";
            case INSURANCE_POLICY -> "insuranceMapper";
            case DRUG -> "drugMapper";
            case MATERIAL -> "materialMapper";
            case SALE_SITE -> "siteMapper";
        });
    }
    @Autowired JdbcTemplate db;
    @Autowired BCryptPasswordEncoder encoder;
    @Autowired public ImageStore images;
    @Value("${app.dashboard}") boolean dashboard;

    private long number(Object value,String field){
        try{
            long n=Long.parseLong(String.valueOf(value));
            if(n>0)return n;
        }catch(NumberFormatException ignored){}
        throw invalid(field,"请输入有效的正整数");
    }
    private String text(Object value,String field,String label,int max){
        if(!(value instanceof String s)||s.isBlank())throw invalid(field,"请填写"+label);
        s=s.strip();
        if(max>0?s.codePointCount(0,s.length())>max:s.getBytes(java.nio.charset.StandardCharsets.UTF_8).length>65535)
            throw invalid(field,label+"过长");
        return s;
    }
    private String hash(Object value,String field){
        if(!(value instanceof String s)||s.isBlank()||s.getBytes(java.nio.charset.StandardCharsets.UTF_8).length>72)
            throw invalid(field,"密码不能为空或超过 72 字节");
        return encoder.encode(s);
    }
    private Map<String,Object> query(Catalog c,Long id){
        Map<String,Object> q=new HashMap<>();
        q.put("table",c.table);
        q.put("id",id);
        q.put("size",1);
        q.put("offset",0);
        return q;
    }
    private Map<String,Object> one(Catalog c,long id,boolean lock){
        var q=query(c,id);
        if(lock)q.put("lock",true);
        return mapper(c).rows(q).stream().findFirst().orElseThrow(Problem::missing);
    }
    private Map<String,Object> view(Catalog c,Map<String,Object> row){
        if(c==DRUG)row.put("imageUrl",row.remove("imagePath")==null?null:"/api/drugs/"+row.get("id")+"/image");
        return row;
    }
    @Transactional(readOnly=true)
    public Map<String,Object> detail(Catalog c,long id){return view(c,one(c,id,false));}
    @Transactional(readOnly=true)
    public String image(long id){return (String)one(DRUG,id,false).get("imagePath");}

    @Transactional(readOnly=true,isolation=Isolation.REPEATABLE_READ)
    public Map<String,Object> list(Catalog c,Map<String,String> filters){
        return list(c,filters,false);
    }
    @Transactional(readOnly=true,isolation=Isolation.REPEATABLE_READ)
    public Map<String,Object> hospitalCities(Map<String,String> filters){
        return list(CITY,filters,true);
    }
    private Map<String,Object> list(Catalog c,Map<String,String> filters,boolean hospitalCities){
        long page=number(filters.getOrDefault("page","1"),"page");
        long size=number(filters.getOrDefault("size","10"),"size");
        if((!List.of(10L,20L,50L).contains(size) && !(c==HOSPITAL && size==3)) || page>Integer.MAX_VALUE)throw invalid("size","分页参数不正确");
        var q=query(c,null);
        q.put("size",size);
        q.put("offset",(page-1)*size);
        if(hospitalCities)q.put("includeHospitalCount",true);
        else if(c==CITY && "true".equals(filters.get("includeResources")))
            q.put("includeResources",true);
        else if(c==CITY && "true".equals(filters.get("includeSiteCount"))){
            q.put("includeSiteCount",true);
            if(!filters.getOrDefault("drugId","").isBlank())
                q.put("cityDrugId",number(filters.get("drugId"),"drugId"));
        }
        if(c==COMPANY && "true".equals(filters.get("includeDrugCount")))q.put("includeDrugCount",true);
        if(c==SALE_SITE && "true".equals(filters.get("pharmaciesOnly")))q.put("pharmaciesOnly",true);
        for(String k:List.of("name","doctorNo","cityId","companyId","departmentId")){
            String v=filters.getOrDefault(k,"").strip();
            if(!v.isEmpty()&&c.fields.containsKey(k))
                q.put(k,k.endsWith("Id")?number(v,k):v.replace("!","!!").replace("%","!%").replace("_","!_"));
        }
        if((c==DEPARTMENT||c==DOCTOR)&&!filters.getOrDefault("hospitalId","").isBlank())
            q.put(c==DOCTOR?"doctorHospitalId":"hospitalId",number(filters.get("hospitalId"),"hospitalId"));
        if(c==SALE_SITE&&!filters.getOrDefault("drugId","").isBlank())
            q.put("siteDrugId",number(filters.get("drugId"),"drugId"));
        long total=mapper(c).count(q);
        var rows=mapper(c).rows(q);
        rows.forEach(r->view(c,r));
        if(q.get("cityDrugId") instanceof Long drugId){
            var drug=one(DRUG,drugId,false);
            return Map.of("items",rows,"total",total,"page",page,"size",size,"drugName",drug.get("name"));
        }
        if(c==SALE_SITE){
            // 与列表共享同一快照，城市网点数不受名称和分页影响。
            var summary=db.queryForObject(
                "SELECT COUNT(*), COUNT(DISTINCT city_id), COUNT(CASE WHEN city_id=? THEN 1 END) FROM sale_site",
                (rs,n)->Map.of("sites",rs.getLong(1),"cities",rs.getLong(2),"inCity",rs.getLong(3)),
                q.getOrDefault("cityId",0L));
            return Map.of("items",rows,"total",total,"page",page,"size",size,"summary",summary);
        }
        return Map.of("items",rows,"total",total,"page",page,"size",size);
    }

    private Problem duplicate(String field,String message){
        Problem p=new Problem(409,"CONFLICT",message);
        p.body.put("field",field);
        return p;
    }
    private long createDoctorAccount(Map<String,Object> body){
        if(body.containsKey("userId"))throw invalid("userId","新增医师时请创建新账号");
        String username=text(body.get("username"),"username","登录名",64);
        try{db.update("insert into sys_user(username,password_hash,role_id) select ?,?,id from sys_role where code='DOCTOR'",username,hash(body.get("initialPassword"),"initialPassword"));}
        catch(org.springframework.dao.DuplicateKeyException e){throw duplicate("username","登录名已存在");}
        return db.queryForObject("select id from sys_user where username=?",Long.class,username);
    }
    public void reset(long id,Map<String,Object> body){
        if(!body.keySet().equals(Set.of("newPassword")))throw invalid("newPassword","仅提交新密码");
        Object uid=one(DOCTOR,id,true).get("userId");
        db.update("update sys_user set password_hash=? where id=?",hash(body.get("newPassword"),"newPassword"),uid);
    }
    private BigDecimal coordinate(Object raw,String key,int limit){
        if(raw==null||raw.toString().isBlank())return null;
        try{
            var n=new BigDecimal(raw.toString());
            if(n.scale()<=7&&n.abs().compareTo(BigDecimal.valueOf(limit))<=0)return n;
        }catch(NumberFormatException ignored){}
        throw invalid(key,"坐标超出范围或超过 7 位小数");
    }
    private void insuranceSource(Map<String,Object> body,Map<String,Object> old,Map<String,Object> values){
        for(String key:List.of("publisher","publishedOn","effectiveOn","sourceUrl")){
            Object raw=body.getOrDefault(key,old.get(key));
            if(raw==null||raw.toString().isBlank())continue;
            if(!(raw instanceof String s))throw invalid(key,"请填写有效的政策资料");
            s=s.strip();
            if(key.equals("publisher")){
                values.put(key,text(s,key,"发布单位",160));
            }else if(key.equals("sourceUrl")){
                if(s.length()>1024||!s.matches("https://www[.]nhsa[.]gov[.]cn/art/[0-9]{4}/[0-9]{1,2}/[0-9]{1,2}/art_[0-9]+_[0-9]+[.]html"))
                    throw invalid(key,"请填写国家医保局官网的政策文章链接（https://www.nhsa.gov.cn/art/…）");
                values.put(key,s);
            }else{
                try{
                    var date=java.time.LocalDate.parse(s);
                    if(date.getYear()<1000||date.getYear()>9999)throw invalid(key,"请输入有效年份");
                    values.put(key,date);
                }catch(java.time.format.DateTimeParseException e){throw invalid(key,"请填写有效日期");}
            }
        }
    }
    public Map<String,Object> save(Catalog c,Long id,Map<String,Object> body,MultipartFile image)throws IOException{
        if(c==CITY&&id!=null)throw new Problem(405,"NO_RENAME","城市不可改名");
        var old=id==null?new HashMap<String,Object>():one(c,id,true);
        var v=new HashMap<String,Object>();
        if(c==INSURANCE_POLICY)insuranceSource(body,old,v);
        for(String k:c.fields.keySet()){
            Object value=body.get(k);
            int max=c.fields.get(k);
            if(max>=0)v.put(k,text(value,k,c.labels.get(k),max));
            else if(k.endsWith("Id")){
                if(k.equals("insuranceId")&&(value==null||value.toString().isBlank()))continue;
                long ref=number(value,k);
                if(k.equals("departmentId")){
                    var names=db.queryForList("select name from department where id=? and hospital_id=? for update",String.class,ref,v.get("hospitalId"));
                    if(names.isEmpty())throw invalid(k,"请选择该医院下的有效科室");
                    v.put("department",names.get(0));
                    v.put(k,ref);
                    continue;
                }
                if(k.equals("hospitalId")&&c==DOCTOR){
                    if(db.queryForList("select id from hospital where id=? and city_id=? for update",ref,v.get("cityId")).isEmpty())
                        throw invalid(k,"请选择该城市下的有效医院");
                    v.put(k,ref);
                    continue;
                }
                Catalog parent=switch(k){
                    case "cityId"->CITY;
                    case "companyId"->COMPANY;
                    case "hospitalId"->HOSPITAL;
                    case "insuranceId"->INSURANCE_POLICY;
                    default->throw invalid(k,"未知关联字段");
                };
                if(db.queryForList("select id from "+parent.table+" where id=? for update",ref).isEmpty())
                    throw invalid(k,c.labels.get(k)+"不存在");
                v.put(k,ref);
            }
        }
        if(c==DOCTOR&&!Set.of("住院医师","主治医师","副主任医师","主任医师").contains(v.get("title")))
            throw invalid("title","请选择规定的医师职称");
        if(id!=null&&c==HOSPITAL&&!Objects.equals(old.get("cityId"),v.get("cityId"))&&count("department where hospital_id=?",id)>0)
            throw invalid("cityId","该医院已有科室，不能直接变更城市");
        if(id!=null&&c==DEPARTMENT&&!Objects.equals(old.get("hospitalId"),v.get("hospitalId"))&&count("doctor where department_id=?",id)>0)
            throw invalid("hospitalId","该科室已有医师，不能直接变更医院");
        if(c==SALE_SITE||c==HOSPITAL){
            var x=coordinate(body.get("longitude"),"longitude",180);
            var y=coordinate(body.get("latitude"),"latitude",90);
            if((x==null)!=(y==null))throw invalid(x==null?"longitude":"latitude","请同时填写经纬度");
            v.put("longitude",x);
            v.put("latitude",y);
            if(c==HOSPITAL){
                Object address=body.get("address");
                v.put("address",address==null||address.toString().isBlank()?null:text(address,"address","地址",255));
            }else v.put("isPharmacy",dashboard?Boolean.TRUE.equals(body.get("isPharmacy")):old.getOrDefault("isPharmacy",false));
        }
        if(c==DOCTOR&&id==null)v.put("userId",createDoctorAccount(body));
        if(c==DRUG)v.put("imagePath",images.save(image,(String)old.get("imagePath")));
        var q=query(c,id);
        q.put("v",v);
        try{
            if(id==null)mapper(c).insert(q);
            else mapper(c).update(q);
        }catch(org.springframework.dao.DuplicateKeyException e){
            if(c==HOSPITAL)throw duplicate("name","该城市已存在同名医院");
            if(c==DEPARTMENT)throw duplicate("name","该医院已存在同名科室");
            if(c==DOCTOR)throw duplicate("doctorNo","医师编号已存在");
            throw e;
        }
        long savedId=((Number)q.get("id")).longValue();
        if(c==HOSPITAL&&(body.containsKey("address")||body.containsKey("longitude")||body.containsKey("latitude"))){
            db.update("DELETE FROM hospital_geo WHERE hospital_id=?",savedId);
            if(v.get("address")!=null||v.get("longitude")!=null)
                db.update("INSERT INTO hospital_geo(hospital_id,address,longitude,latitude) VALUES(?,?,?,?)",
                    savedId,v.get("address"),v.get("longitude"),v.get("latitude"));
        }
        return detail(c,savedId);
    }

    // Replace only the original teaching fixtures. Preserve IDs and dependent records.
    public Map<String,Integer> replaceDemoLocations(List<Map<String,Object>> places)throws IOException{
        String[] cities={"沈阳市","大连市","鞍山市"};
        String[] hospitals={"仁和","松林","滨江","明德","云山","康宁"};
        String[] stores={"惠民药店","康宁药店","仁和药店"};
        double[][] centers={{123.43,41.81},{121.62,38.92},{122.99,41.11}};
        if(places.size()!=15)throw invalid("places","需要六家医院和九家药店");
        Set<String> names=new HashSet<>(),points=new HashSet<>();
        for(int i=0;i<3;i++){
            String prefix="甲乙丙".substring(i,i+1),demo=prefix+"市";
            long city=i+1;
            if(!demo.equals(one(CITY,city,true).get("name"))||count("city where name=?",cities[i])!=0)
                throw new Problem(409,"CITY_CHANGED","城市已迁移或已有同名城市，未修改资料");
            for(int k=0;k<5;k++){
                boolean hospital=k<2;
                long id=hospital?2*i+k+1:3*i+k-1;
                Catalog kind=hospital?HOSPITAL:SALE_SITE;
                var before=one(kind,id,true);
                String expected=hospital?demo+hospitals[2*i+k]+"医院":stores[k-2];
                if(!expected.equals(before.get("name"))||((Number)before.get("cityId")).longValue()!=city||
                   (hospital?(before.get("longitude")!=null||before.get("address")!=null):
                     !(prefix+"路"+(k-1)+"号").equals(before.get("address"))))
                    throw new Problem(409,"DATA_CHANGED","原始样例已修改，已取消整批替换："+expected);
                var r=places.get(i*5+k);
                String name=text(r.get("name"),"name","地点名称",128);
                String address=text(r.get("address"),"address","详细地址",255);
                var x=coordinate(r.get("longitude"),"longitude",180);
                var y=coordinate(r.get("latitude"),"latitude",90);
                if(!cities[i].equals(r.get("city"))||!(hospital?"hospital":"site").equals(r.get("kind"))||
                   x==null||y==null||Math.abs(x.doubleValue()-centers[i][0])>0.65||Math.abs(y.doubleValue()-centers[i][1])>0.55||
                   !names.add(city+":"+name)||!points.add(x.stripTrailingZeros()+":"+y.stripTrailingZeros()))
                    throw invalid("places","请核对城市、类型和位置，不能重复选点");
                save(kind,id,Map.of("cityId",city,"name",name,"address",address,"longitude",x,"latitude",y,"isPharmacy",true),null);
            }
            db.update("UPDATE city SET name=? WHERE id=?",cities[i],city);
        }
        return Map.of("cities",3,"hospitals",6,"sites",9);
    }

    private long count(String sql,Object... args){return db.queryForObject("select count(*) from "+sql,Long.class,args);}
    // 统计当前库中实际指向主键的外键。
    private void exportedReferences(Catalog c,long id,Map<String,Long> refs){
        db.execute((org.springframework.jdbc.core.ConnectionCallback<Void>) conn->{
            var meta=conn.getMetaData();
            String schema=conn.getSchema();
            String quote=meta.getIdentifierQuoteString().trim();
            try(var keys=meta.getExportedKeys(conn.getCatalog(),schema,c.table)){
                while(keys.next()){
                    if(!"id".equalsIgnoreCase(keys.getString("PKCOLUMN_NAME")))continue;
                    String table=keys.getString("FKTABLE_NAME"), column=keys.getString("FKCOLUMN_NAME");
                    if(!Objects.equals(conn.getCatalog(),keys.getString("FKTABLE_CAT"))||
                       !Objects.equals(schema,keys.getString("FKTABLE_SCHEM")))continue;
                    if(!table.matches("[a-zA-Z0-9_]+")||!column.matches("[a-zA-Z0-9_]+"))throw conflict();
                    long n=count(quote+table+quote+" where "+quote+column+quote+"=?",id);
                    if(n>0)refs.put(table+"."+column,n);
                }
            }
            return null;
        });
    }

    @Transactional(readOnly=true,propagation=Propagation.REQUIRES_NEW)
    public void checkReferences(Catalog c,long id){
        Map<String,Long> refs=new LinkedHashMap<>();
        if(c==DOCTOR||c==DRUG)exportedReferences(c,id,refs);
        if(c==SALE_SITE)refs.put("siteDrugs",count("site_drug where site_id=?",id));
        if(c==HOSPITAL)refs.put("departments",count("department where hospital_id=?",id));
        if(c==DEPARTMENT)refs.put("doctors",count("doctor where department_id=?",id));
        if(c==CITY){
            refs.put("hospitals",count("hospital where city_id=?",id));
            refs.put("doctors",count("doctor where city_id=?",id));
            refs.put("sites",count("sale_site where city_id=?",id));
        }
        if(c==COMPANY){
            refs.put("policies",count("company_policy where company_id=?",id));
            refs.put("drugs",count("drug where company_id=?",id));
        }
        if(c==INSURANCE_POLICY)refs.put("drugs",count("drug where insurance_id=?",id));
        if(refs.values().stream().anyMatch(n->n>0)){
            Problem p=new Problem(409,c+"_IN_USE","仍有资料引用，无法删除");
            p.body.put("references",refs);
            throw p;
        }
    }
    public void delete(Catalog c,long id){
        var old=one(c,id,true);
        checkReferences(c,id);
        if(c==HOSPITAL)db.update("DELETE FROM hospital_geo WHERE hospital_id=?",id);
        mapper(c).delete(query(c,id));
        if(c==DOCTOR)db.update("update sys_user set enabled=false where id=?",old.get("userId"));
        if(c==DRUG)images.onCompletion(null,(String)old.get("imagePath"));
    }
}
