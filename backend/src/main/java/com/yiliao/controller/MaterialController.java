package com.yiliao.controller;

import com.yiliao.service.MaterialService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/materials")
public class MaterialController extends FormController<MaterialService> {
    public MaterialController(MaterialService service){super(service);}
}
