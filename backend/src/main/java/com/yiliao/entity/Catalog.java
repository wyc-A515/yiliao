package com.yiliao.entity;

import java.util.*;
import static com.yiliao.config.Problem.*;

public enum Catalog {
    DOCTOR("doctors", "doctor", "doctorNo:医师编号:32 name:姓名:64 cityId:所属城市 hospitalId:所属医院 departmentId:所属科室 title:职称:64"),
    HOSPITAL("hospitals", "hospital", "name:医院名称:128 cityId:所属城市"),
    DEPARTMENT("departments", "department", "name:科室名称:64 hospitalId:所属医院"),
    COMPANY("companies", "company", "name:公司名称:128"),
    COMPANY_POLICY("company-policies", "company_policy", "companyId:所属公司 name:政策名称:128 type:类型:64 content:正文:0"),
    CITY("cities", "city", "name:城市名称:64"),
    INSURANCE_POLICY("insurance-policies", "insurance_policy", "name:政策名称:128 type:类型:64 content:正文:0"),
    DRUG("drugs", "drug", "name:药品名称:128 spec:规格:128 companyId:所属公司 insuranceId:医保政策"),
    MATERIAL("materials", "material", "name:材料名称:128 description:材料说明:0"),
    SALE_SITE("sites", "sale_site", "name:地点名称:128 cityId:所属城市 address:详细地址:255 longitude:经度 latitude:纬度 isPharmacy:药店");

    public final String path, table;
    public final Map<String,Integer> fields = new LinkedHashMap<>();
    public final Map<String,String> labels = new LinkedHashMap<>();
    Catalog(String path,String table,String spec) {
        this.path=path;
        this.table=table;
        for(String item:spec.split(" ")) {
            String[] a=item.split(":");
            fields.put(a[0], a.length==3?Integer.parseInt(a[2]):-1);
            labels.put(a[0],a[1]);
        }
    }
    public static Catalog of(String path) {
        for(Catalog c:values()) if(c.path.equals(path)) return c;
        throw missing();
    }
}
