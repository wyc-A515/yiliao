package com.yiliao.service;

import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.beans.factory.annotation.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import static com.yiliao.config.Problem.missing;

@Service
public class DashboardService {
    @Autowired JdbcTemplate db;
    @Value("${app.dashboard}") boolean dashboard;
    private long count(String table){
        return db.queryForObject("select count(*) from "+table,Long.class);
    }
    @Transactional(readOnly=true,isolation=Isolation.REPEATABLE_READ)
    public Map<String,Object> dashboard(){
        if(!dashboard)throw missing();
        return Map.of("counts",Map.of("doctors",count("doctor"),"companies",count("company"),"drugs",count("drug"),"pharmacies",count("sale_site where is_pharmacy=true")),
            "byTitle",db.queryForList("select title as name,count(*) as total from doctor group by title"),
            "byDepartment",db.queryForList("select coalesce(d.name,t.department) as name,count(*) as total from doctor t left join department d on d.id=t.department_id group by coalesce(d.name,t.department)"));
    }
}
