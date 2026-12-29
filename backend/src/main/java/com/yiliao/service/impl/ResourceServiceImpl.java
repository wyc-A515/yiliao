package com.yiliao.service.impl;

import java.util.Map;
import java.io.IOException;
import com.yiliao.entity.Catalog;
import com.yiliao.service.*;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.web.multipart.MultipartFile;
import static com.yiliao.config.Problem.conflict;

abstract class ResourceServiceImpl implements ResourceService {
    protected final CatalogService catalog;
    private final Catalog type;
    protected ResourceServiceImpl(CatalogService catalog,Catalog type){
        this.catalog=catalog;
        this.type=type;
    }
    public Object list(Map<String,String> filters){return catalog.list(type,filters);}
    public Object detail(long id){return catalog.detail(type,id);}
    public Object save(Long id,Map<String,Object> body,MultipartFile image)throws IOException{
        return catalog.save(type,id,body,image);
    }
    public void delete(long id){
        try{catalog.delete(type,id);}
        catch(DataIntegrityViolationException ex){
            // 原事务回滚后再读取已提交的引用，避免沿用删除前的快照。
            catalog.checkReferences(type,id);
            throw conflict();
        }
    }
}
