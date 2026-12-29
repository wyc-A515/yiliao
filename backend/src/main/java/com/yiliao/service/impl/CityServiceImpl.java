package com.yiliao.service.impl;

import com.yiliao.entity.Catalog;
import com.yiliao.service.CatalogService;
import com.yiliao.service.CityService;
import org.springframework.stereotype.Service;

@Service
public class CityServiceImpl extends ResourceServiceImpl implements CityService {
    public CityServiceImpl(CatalogService catalog){super(catalog,Catalog.CITY);}
}
