package com.yiliao.service.impl;

import com.yiliao.entity.Catalog;
import com.yiliao.service.CatalogService;
import com.yiliao.service.CompanyService;
import org.springframework.stereotype.Service;

@Service
public class CompanyServiceImpl extends ResourceServiceImpl implements CompanyService {
    public CompanyServiceImpl(CatalogService catalog){super(catalog,Catalog.COMPANY);}
}
