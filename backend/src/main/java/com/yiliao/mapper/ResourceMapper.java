package com.yiliao.mapper;

import java.util.*;

public interface ResourceMapper {
    List<Map<String,Object>> rows(Map<String,Object> q);
    long count(Map<String,Object> q);
    int insert(Map<String,Object> q);
    int update(Map<String,Object> q);
    int delete(Map<String,Object> q);
}
