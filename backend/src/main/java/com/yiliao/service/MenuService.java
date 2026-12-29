package com.yiliao.service;

import com.yiliao.entity.Permission;
import com.yiliao.entity.PermissionModel;
import com.yiliao.mapper.CatalogMapper;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class MenuService {
    private final CatalogMapper mapper;
    public MenuService(CatalogMapper mapper){this.mapper=mapper;}

    public List<PermissionModel> tree(long userId,String role){
        List<Permission> rows=mapper.permissions(userId);
        Map<Long,PermissionModel> nodes=new HashMap<>();
        List<PermissionModel> roots=new ArrayList<>();
        for(var row:rows){
            if(row.id()<=0||nodes.put(row.id(),new PermissionModel(row,"DOCTOR".equals(role)))!=null)
                throw new IllegalStateException("菜单编号无效或重复");
        }
        for(var row:rows){
            var node=nodes.get(row.id());
            if(row.pid()==0)roots.add(node);
            else{
                var parent=nodes.get(row.pid());
                if(parent==null)throw new IllegalStateException("菜单缺少父节点");
                parent.children().add(node);
            }
        }
        var queue=new ArrayDeque<>(roots);
        int count=0;
        while(!queue.isEmpty()){
            count++;
            queue.addAll(queue.remove().children());
        }
        if(count!=rows.size())throw new IllegalStateException("菜单存在循环引用");
        return roots;
    }
}
