package com.yiliao;

import com.yiliao.config.LocalMySql;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.core.env.Environment;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;

@SpringBootApplication(exclude=UserDetailsServiceAutoConfiguration.class)
public class YiliaoApplication {
    public static void main(String[] args){
        SpringApplication app = new SpringApplication(YiliaoApplication.class);
        // 两种 IDEA 工作目录共用项目根目录下的药品图片。
        Path cwd = Path.of("").toAbsolutePath().normalize();
        if (cwd.endsWith("backend") && Files.isRegularFile(cwd.resolveSibling("pom.xml"))) {
            app.setDefaultProperties(Map.of("app.data-dir", "../data"));
        }
        app.addInitializers(context -> LocalMySql.startIfConfigured(context.getEnvironment()));
        app.run(args);
    }
    @Bean BCryptPasswordEncoder encoder(){return new BCryptPasswordEncoder();}
    @Bean ApplicationRunner initialize(JdbcTemplate db, Environment env, BCryptPasswordEncoder encoder){
        return args->{
            db.execute("""
                CREATE TABLE IF NOT EXISTS hospital_geo (
                  hospital_id BIGINT PRIMARY KEY, address VARCHAR(255),
                  longitude DECIMAL(10,7), latitude DECIMAL(10,7))
                """);
            boolean demo=env.acceptsProfiles(org.springframework.core.env.Profiles.of("demo"));
            if(db.queryForObject("select count(*) from sys_user",Long.class)>0){
                if(demo){
                    initializeHospitals(db);
                    initializeSiteDrugs(db);
                    initializeInsurance(db);
                }
                return;
            }
            if(demo)db.update("MERGE INTO sys_role(id,code,name) KEY(id) VALUES(1,'ADMIN','管理员'),(2,'DOCTOR','医师')");
            String pass=demo?"Admin123!":env.getRequiredProperty("ADMIN_PASSWORD");
            if(pass.isBlank()||pass.getBytes(java.nio.charset.StandardCharsets.UTF_8).length>72)throw new IllegalArgumentException("ADMIN_PASSWORD");
            String add="insert into sys_user(username,password_hash,role_id) select ?,?,id from sys_role where code=?";
            db.update(add,"admin",encoder.encode(pass),"ADMIN");
            if(!demo)return;
            db.update(add,"doctor",encoder.encode("Doctor123!"),"DOCTOR");
            db.update("insert into city(name) values('甲市'),('乙市'),('丙市')");
            initializeHospitals(db);
            db.update("insert into doctor(doctor_no,name,department,title,city_id,user_id,department_id) values('D001','林晓','内科','主治医师',1,2,1)");
            db.update("insert into company(name) values('青禾医药（示例）'),('云川制药（示例）')");
            db.update("insert into company_policy(company_id,name,type,content) values(1,'资料申领','服务','请在工作日提交申请。')");
            initializeInsurance(db);
            db.update("insert into material(name,description) values('申请表','请填写申请人和申请日期。')");
            for(int i=1;i<=25;i++){
                db.update("insert into drug(name,spec,company_id,insurance_id) values(?,?,?,?)","药品"+i,"12 片 / 盒",1+i%2,i%2==0?null:1);
            }
            var pharmacies=java.util.List.of("惠民药店","康宁药店","仁和药店");
            for(var city:db.queryForList("select id,name from city order by id")){
                long cityId=((Number)city.get("id")).longValue();
                String road=city.get("name").toString().replace("市","路");
                for(int i=0;i<pharmacies.size();i++){
                    int point=(int)(cityId-1)*pharmacies.size()+i+1;
                    db.update("insert into sale_site(name,city_id,address,is_pharmacy,longitude,latitude) values(?,?,?,true,?,?)",
                        pharmacies.get(i),cityId,road+(i+1)+"号",116.35+point*.001,39.9+point%7*.005);
                }
            }
            initializeSiteDrugs(db);
        };
    }

    private void initializeInsurance(JdbcTemplate db){
        if(db.queryForObject("SELECT COUNT(*) FROM demo_seed WHERE seed_key='national_insurance_v1'",Long.class)>0)return;
        record Notice(String name,String type,String publisher,String published,String effective,String url,String content){}
        var notices=java.util.List.of(
            new Notice("基本医疗保险用药管理暂行办法","用药管理","国家医疗保障局","2020-07-31","2020-09-01",
                "https://www.nhsa.gov.cn/art/2020/7/31/art_37_3387.html",
                "介绍国家医保药品目录如何制定和调整，以及药品纳入目录后，医保基金支付和用药监督遵循的规则。"),
            new Notice("关于建立完善国家医保谈判药品“双通道”管理机制的指导意见","药品供应","国家医保局、国家卫生健康委","2021-05-10",null,
                "https://www.nhsa.gov.cn/art/2021/5/10/art_37_5023.html",
                "定点医疗机构和定点零售药店共同保障谈判药品供应。文件说明药店遴选、处方流转、支付管理和用药安全等要求。"),
            new Notice("关于印发《国家基本医疗保险、生育保险和工伤保险药品目录》以及《商业健康保险创新药品目录》（2025年）的通知","药品目录","国家医保局、人力资源社会保障部","2025-12-07","2026-01-01",
                "https://www.nhsa.gov.cn/art/2025/12/7/art_104_18970.html",
                "文件公布 2025 年两份药品目录。新版基本医保药品目录自 2026 年 1 月 1 日起执行。具体药品、限定支付范围及目录附件见原文。"));
        for(Notice n:notices){
            Object[] params={n.name,n.type,n.publisher,n.published,n.effective,n.url,n.content};
            // 只替换未改动的原始占位数据，沿用其主键和药品引用。
            if(n==notices.get(0)&&db.update("""
                UPDATE insurance_policy SET name=?,type=?,publisher=?,published_on=?,effective_on=?,source_url=?,content=?
                WHERE id=1 AND name='甲市示例政策' AND type='门诊' AND content='教学用虚构资料。'
                AND publisher IS NULL AND source_url IS NULL AND published_on IS NULL AND effective_on IS NULL
                """,params)>0)continue;
            if(db.queryForObject("SELECT count(*) FROM insurance_policy WHERE source_url=? OR name=?",Long.class,n.url,n.name)==0)
                db.update("INSERT INTO insurance_policy(name,type,publisher,published_on,effective_on,source_url,content) VALUES(?,?,?,?,?,?,?)",params);
        }
        db.update("INSERT INTO demo_seed(seed_key) VALUES('national_insurance_v1')");
    }

    // 仅对原始演示药店和药品填充一次。用户清空药店后，重启不再补回。
    private void initializeSiteDrugs(JdbcTemplate db){
        if(db.queryForObject("SELECT count(*) FROM demo_seed WHERE seed_key='site_drugs'",Long.class)>0)return;
        if(db.queryForObject("SELECT count(*) FROM site_drug",Long.class)==0){
            db.update("""
                INSERT INTO site_drug(site_id,drug_id,quantity)
                SELECT s.id,d.id,CASE WHEN s.id=1 AND d.id=6 THEN 0 ELSE 5+MOD(s.id*13+d.id*7,46) END
                FROM sale_site s JOIN city c ON c.id=s.city_id CROSS JOIN drug d
                WHERE s.id BETWEEN 1 AND 9 AND s.is_pharmacy=TRUE
                AND c.name IN ('甲市','乙市','丙市')
                AND s.name IN ('惠民药店','康宁药店','仁和药店')
                AND d.id BETWEEN 1 AND 25 AND d.name=CONCAT('药品',d.id)
                AND MOD(d.id-1+25-MOD((s.id-1)*3,25),25)<6
                """);
        }
        db.update("INSERT INTO demo_seed(seed_key) VALUES('site_drugs')");
    }

    private void initializeHospitals(JdbcTemplate db){
        seedHospitals(db);
        if(db.queryForObject("select count(*) from demo_seed where seed_key='specialties'",Long.class)>0)return;
        // 只补充原有演示医院，已有科室和医师的编号保持不变。
        var specialties=java.util.Map.of("甲市仁和医院","骨科","甲市松林医院","康复医学科",
            "乙市滨江医院","神经内科","乙市明德医院","新生儿科","丙市云山医院","眼科","丙市康宁医院","睡眠医学科");
        for(var hospital:db.queryForList("select id,name from hospital order by id")){
            String dept=specialties.get(hospital.get("name"));
            if(dept!=null)db.update("insert into department(name,hospital_id) select ?,? where not exists " +
                "(select 1 from department where hospital_id=? and name=?)",dept,hospital.get("id"),hospital.get("id"),dept);
        }
        db.update("insert into demo_seed(seed_key) values('specialties')");
    }

    // 只为演示库原有的示例城市初始化一次，不给旧档案猜测医院。
    private void seedHospitals(JdbcTemplate db){
        if(db.queryForObject("select count(*) from demo_seed where seed_key='hospitals'",Long.class)>0)return;
        if(db.queryForObject("select count(*) from hospital",Long.class)==0){
            for(var city:db.queryForList("select id,name from city where name in ('甲市','乙市','丙市') order by id")){
                var names=switch(city.get("name").toString()){
                    case "甲市" -> java.util.List.of("甲市仁和医院","甲市松林医院");
                    case "乙市" -> java.util.List.of("乙市滨江医院","乙市明德医院");
                    case "丙市" -> java.util.List.of("丙市云山医院","丙市康宁医院");
                    default -> throw new IllegalStateException("未知示例城市");
                };
                for(String name:names){
                    db.update("insert into hospital(name,city_id) values(?,?)",name,city.get("id"));
                    var hospital=db.queryForObject("select id from hospital where name=? and city_id=?",Long.class,name,city.get("id"));
                    for(String dept:java.util.List.of("内科","外科","儿科","妇产科","心血管内科","急诊科"))
                        db.update("insert into department(name,hospital_id) values(?,?)",dept,hospital);
                }
            }
        }
        db.update("insert into demo_seed(seed_key) values('hospitals')");
    }
}
