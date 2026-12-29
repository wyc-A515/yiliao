package com.yiliao.controller;

import com.yiliao.service.SiteDrugService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/sites/{siteId}/drugs")
public class SiteDrugController {
    private final SiteDrugService inventory;
    public SiteDrugController(SiteDrugService inventory){this.inventory=inventory;}

    @GetMapping
    public Object list(@PathVariable long siteId){return inventory.list(siteId);}

    @PostMapping("/{drugId}") @ResponseStatus(HttpStatus.CREATED)
    public void add(@PathVariable long siteId,@PathVariable long drugId,@RequestBody Map<String,Object> body){
        inventory.add(siteId,drugId,body.get("quantity"));
    }

    @PutMapping("/{drugId}") @ResponseStatus(HttpStatus.NO_CONTENT)
    public void change(@PathVariable long siteId,@PathVariable long drugId,@RequestBody Map<String,Object> body){
        inventory.change(siteId,drugId,body.get("quantity"),body.get("previous"));
    }

    @DeleteMapping("/{drugId}") @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remove(@PathVariable long siteId,@PathVariable long drugId,@RequestParam int previous){
        inventory.remove(siteId,drugId,previous);
    }
}
