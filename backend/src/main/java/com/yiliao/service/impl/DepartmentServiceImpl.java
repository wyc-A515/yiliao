package com.yiliao.service.impl;

import com.yiliao.entity.Catalog;
import com.yiliao.service.CatalogService;
import com.yiliao.service.DepartmentService;
import org.springframework.stereotype.Service;

@Service
public class DepartmentServiceImpl extends ResourceServiceImpl implements DepartmentService {
    public DepartmentServiceImpl(CatalogService catalog){super(catalog,Catalog.DEPARTMENT);}
}
