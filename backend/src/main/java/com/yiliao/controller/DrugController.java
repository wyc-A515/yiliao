package com.yiliao.controller;

import com.yiliao.service.*;
import static com.yiliao.config.Problem.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartHttpServletRequest;
import org.springframework.http.*;
import java.util.*;
import java.io.IOException;
import java.nio.file.Files;

@RestController
@RequestMapping("/api/drugs")
public class DrugController extends CatalogController<DrugService> {
    public DrugController(DrugService service){super(service);}
    @Autowired ImageStore images;
    @GetMapping("/{id}/image")
    public ResponseEntity<byte[]> image(@PathVariable long id)throws IOException{
        String file=service.image(id);
        var path=images.resolve(file);
        if(!Files.exists(path))throw missing();
        return ResponseEntity.ok().contentType(file.endsWith(".png")?MediaType.IMAGE_PNG:MediaType.IMAGE_JPEG).body(Files.readAllBytes(path));
    }
    @PostMapping(consumes="multipart/form-data") @ResponseStatus(HttpStatus.CREATED)
    public Object createDrug(MultipartHttpServletRequest r)throws IOException{return drug(null,r);}
    @PutMapping(value="/{id}",consumes="multipart/form-data")
    public Object editDrug(@PathVariable long id,MultipartHttpServletRequest r)throws IOException{return drug(id,r);}
    private Object drug(Long id,MultipartHttpServletRequest r)throws IOException{
        Map<String,Object> body=new HashMap<>();
        r.getParameterMap().forEach((k,v)->{
            if(v.length!=1||k.startsWith("insuranceId")&&!k.equals("insuranceId"))throw invalid(k,"请勿重复提交，医保政策仅可选一项");
            body.put(k,v[0]);
        });
        if(r.getFiles("image").size()>1||r.getMultiFileMap().keySet().stream().anyMatch(k->!k.equals("image")))throw invalid("image","最多上传一张图片");
        return service.save(id,body,r.getFile("image"));
    }
}
