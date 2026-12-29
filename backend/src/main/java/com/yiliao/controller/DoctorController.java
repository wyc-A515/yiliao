package com.yiliao.controller;

import com.yiliao.service.DoctorService;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import java.util.Map;

@RestController
@RequestMapping("/api/doctors")
public class DoctorController extends FormController<DoctorService> {
    public DoctorController(DoctorService service){super(service);}
    @PostMapping("/{id}/password") @ResponseStatus(HttpStatus.NO_CONTENT)
    public void reset(@PathVariable long id,@RequestBody Map<String,Object> body){service.reset(id,body);}
}
