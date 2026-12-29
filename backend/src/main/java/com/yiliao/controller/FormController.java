package com.yiliao.controller;

import com.yiliao.service.ResourceService;
import java.util.Map;
import java.io.IOException;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;

public abstract class FormController<S extends ResourceService> extends CatalogController<S> {
    protected FormController(S service){super(service);}
    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    public Object add(@RequestBody Map<String,Object> body)throws IOException{return service.save(null,body,null);}
    @PutMapping("/{id}")
    public Object edit(@PathVariable long id,@RequestBody Map<String,Object> body)throws IOException{return service.save(id,body,null);}
}
