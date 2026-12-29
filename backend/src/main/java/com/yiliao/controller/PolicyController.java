package com.yiliao.controller;

import com.yiliao.service.PolicyService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/company-policies")
public class PolicyController extends FormController<PolicyService> {
    public PolicyController(PolicyService service){super(service);}
}
