package com.yiliao.entity;

import java.util.ArrayList;
import java.util.List;

public record PermissionModel(String name,String path,String component,MetaModel meta,List<PermissionModel> children){
    public record MetaModel(String title){}
    public PermissionModel(Permission row,boolean doctor){
        this(row.name(),row.path(),row.component(),new MetaModel(row.title()+(doctor?"查询":"")),new ArrayList<>());
    }
}
