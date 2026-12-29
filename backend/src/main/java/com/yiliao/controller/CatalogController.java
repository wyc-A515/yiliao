package com.yiliao.controller;

import com.yiliao.service.ResourceService;
import java.util.Map;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;

public abstract class CatalogController<S extends ResourceService> {
    protected final S service;
    protected CatalogController(S service){this.service=service;}

    @GetMapping public Object list(@RequestParam Map<String,String> filters){return service.list(filters);}
    @GetMapping("/{id}") public Object detail(@PathVariable long id){return service.detail(id);}
    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable long id){service.delete(id);}
}
