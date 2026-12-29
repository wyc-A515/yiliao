package com.yiliao.controller;

import com.yiliao.service.SiteService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/sites")
public class SiteController extends FormController<SiteService> {
    public SiteController(SiteService service){super(service);}
}
