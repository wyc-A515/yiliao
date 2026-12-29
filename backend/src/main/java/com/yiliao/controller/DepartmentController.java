package com.yiliao.controller;

import com.yiliao.service.DepartmentService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/departments")
public class DepartmentController extends FormController<DepartmentService> {
    public DepartmentController(DepartmentService service){super(service);}
}
