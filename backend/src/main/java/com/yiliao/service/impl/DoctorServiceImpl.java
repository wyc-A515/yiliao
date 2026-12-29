package com.yiliao.service.impl;

import com.yiliao.entity.Catalog;
import com.yiliao.service.CatalogService;
import com.yiliao.service.DoctorService;
import org.springframework.stereotype.Service;

@Service
public class DoctorServiceImpl extends ResourceServiceImpl implements DoctorService {
    public DoctorServiceImpl(CatalogService catalog){super(catalog,Catalog.DOCTOR);}
    public void reset(long id,java.util.Map<String,Object> body){catalog.reset(id,body);}
}
