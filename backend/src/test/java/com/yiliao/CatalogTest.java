package com.yiliao;

import com.yiliao.config.Problem;
import com.yiliao.service.CatalogService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;
import java.util.Map;
import static com.yiliao.entity.Catalog.*;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(properties={
    "spring.datasource.url=jdbc:h2:mem:catalog;MODE=MySQL;DATABASE_TO_LOWER=TRUE",
    "spring.profiles.active=demo"
})
@Transactional
class CatalogTest {
    @Autowired CatalogService service;
    @Autowired com.yiliao.service.MenuService menus;

    @Test void adminMenuIsComplete(){
        assertEquals(9,menus.tree(1,"ADMIN").size());
    }

    @Test void cityCannotBeRenamedOrDeletedWhileInUse(){
        Problem rename=assertThrows(Problem.class,()->service.save(CITY,1L,Map.of("name","测试市"),null));
        assertEquals("NO_RENAME",rename.body.get("code"));
        Problem deletion=assertThrows(Problem.class,()->service.delete(CITY,1));
        assertEquals(Map.of("doctors",1L,"sites",3L,"hospitals",2L),deletion.body.get("references"));
    }

    @Test void referencesFollowCompanyRename() throws Exception {
        service.save(COMPANY,1L,Map.of("name","新名称"),null);
        assertEquals("新名称",service.detail(DRUG,2).get("companyName"));
        assertEquals("新名称",service.detail(COMPANY_POLICY,1).get("companyName"));
    }

    @Test void materialIsIndependent() {
        var material=service.detail(MATERIAL,1);
        db.update("delete from site_drug where drug_id=1");
        service.delete(DRUG,1);
        assertEquals(material,service.detail(MATERIAL,1));
    }

    @Test void coordinatePairIsMandatory(){
        var data=Map.<String,Object>of("name","网点","cityId",1,"address","甲路","longitude",120);
        var error=assertThrows(Problem.class,()->service.save(SALE_SITE,null,data,null));
        assertEquals("latitude",error.body.get("field"));
    }

    @Autowired org.springframework.jdbc.core.JdbcTemplate db;

    @Test void doctorAndDrugUseActualForeignKeys(){
        db.update("delete from site_drug where drug_id=1");
        db.execute("create table test_link(doctor_ref bigint references doctor(id), drug_ref bigint references drug(id))");
        try{
            db.update("insert into test_link values(1,1)");
            for(var type:java.util.List.of(DOCTOR,DRUG)){
                var p=assertThrows(Problem.class,()->service.delete(type,1));
                assertEquals(Map.of("test_link."+type.table+"_ref",1L),p.body.get("references"));
                assertNotNull(service.detail(type,1));
            }
        }finally{
            db.execute("drop table test_link");
        }
    }
}
