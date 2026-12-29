package com.yiliao.controller;

import com.yiliao.service.CompanyService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/companies")
public class CompanyController extends FormController<CompanyService> {
    public CompanyController(CompanyService service){super(service);}
}
