package com.yiliao.controller;

import com.yiliao.service.CityService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cities")
public class CityController extends FormController<CityService> {
    public CityController(CityService service){super(service);}
}
