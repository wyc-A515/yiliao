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
    @PostMapping("/demo-locations")
    public Object locations(@RequestBody java.util.List<Map<String,Object>> places)throws java.io.IOException{
        return catalog.replaceDemoLocations(places);
    }
    @GetMapping("/cities")
    public Object cities(@RequestParam Map<String,String> filters){return catalog.hospitalCities(filters);}
}
