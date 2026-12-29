package com.yiliao.service.impl;

import com.yiliao.entity.Catalog;
import com.yiliao.service.CatalogService;
import com.yiliao.service.PolicyService;
import org.springframework.stereotype.Service;

@Service
public class PolicyServiceImpl extends ResourceServiceImpl implements PolicyService {
    public PolicyServiceImpl(CatalogService catalog){super(catalog,Catalog.COMPANY_POLICY);}
}
