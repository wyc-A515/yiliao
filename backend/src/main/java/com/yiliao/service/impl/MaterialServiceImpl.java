package com.yiliao.service.impl;

import com.yiliao.entity.Catalog;
import com.yiliao.service.CatalogService;
import com.yiliao.service.MaterialService;
import org.springframework.stereotype.Service;

@Service
public class MaterialServiceImpl extends ResourceServiceImpl implements MaterialService {
    public MaterialServiceImpl(CatalogService catalog){super(catalog,Catalog.MATERIAL);}
}
