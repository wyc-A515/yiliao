package com.yiliao.service.impl;

import com.yiliao.entity.Catalog;
import com.yiliao.service.CatalogService;
import com.yiliao.service.SiteService;
import org.springframework.stereotype.Service;

@Service
public class SiteServiceImpl extends ResourceServiceImpl implements SiteService {
    public SiteServiceImpl(CatalogService catalog){super(catalog,Catalog.SALE_SITE);}
}
