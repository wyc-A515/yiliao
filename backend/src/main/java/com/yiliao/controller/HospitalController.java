package com.yiliao.controller;

import com.yiliao.service.HospitalService;
import com.yiliao.service.CatalogService;
import java.util.Map;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/hospitals")
public class HospitalController extends FormController<HospitalService> {
    private final CatalogService catalog;
    public HospitalController(HospitalService service,CatalogService catalog){
        super(service);
        this.catalog=catalog;
    }
    @GetMapping("/cities")
    public Object cities(@RequestParam Map<String,String> filters){return catalog.hospitalCities(filters);}
}
