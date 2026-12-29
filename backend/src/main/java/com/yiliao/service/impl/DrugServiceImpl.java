package com.yiliao.service.impl;

import com.yiliao.entity.Catalog;
import com.yiliao.service.CatalogService;
import com.yiliao.service.DrugService;
import org.springframework.stereotype.Service;

@Service
public class DrugServiceImpl extends ResourceServiceImpl implements DrugService {
    public DrugServiceImpl(CatalogService catalog){super(catalog,Catalog.DRUG);}
    public String image(long id){return catalog.image(id);}
}
