package com.yiliao.service.impl;

import com.yiliao.entity.Catalog;
import com.yiliao.service.CatalogService;
import com.yiliao.service.InsuranceService;
import org.springframework.stereotype.Service;

@Service
public class InsuranceServiceImpl extends ResourceServiceImpl implements InsuranceService {
    public InsuranceServiceImpl(CatalogService catalog){super(catalog,Catalog.INSURANCE_POLICY);}
}
