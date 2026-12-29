package com.yiliao.service.impl;

import com.yiliao.entity.Catalog;
import com.yiliao.service.CatalogService;
import com.yiliao.service.HospitalService;
import org.springframework.stereotype.Service;

@Service
public class HospitalServiceImpl extends ResourceServiceImpl implements HospitalService {
    public HospitalServiceImpl(CatalogService catalog){super(catalog,Catalog.HOSPITAL);}
}
