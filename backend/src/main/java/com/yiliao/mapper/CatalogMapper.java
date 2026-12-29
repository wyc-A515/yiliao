package com.yiliao.mapper;

import org.apache.ibatis.annotations.Mapper;
import java.util.*;

@Mapper
public interface CatalogMapper {
    List<com.yiliao.entity.Permission> permissions(long userId);
}
