package com.yiliao.controller;

import com.yiliao.service.InsuranceService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/insurance-policies")
public class InsuranceController extends FormController<InsuranceService> {
    public InsuranceController(InsuranceService service){super(service);}
}
