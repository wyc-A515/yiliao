package com.yiliao.controller;

import com.yiliao.service.DashboardService;
import org.springframework.web.bind.annotation.*;

@RestController
public class DashboardController {
    private final DashboardService service;
    public DashboardController(DashboardService service){this.service=service;}
    @GetMapping("/api/dashboard") public Object dashboard(){return service.dashboard();}
}
