package com.yiliao.service;

import java.io.IOException;
import java.util.Map;
import org.springframework.web.multipart.MultipartFile;

public interface ResourceService {
    Object list(Map<String,String> filters);
    Object detail(long id);
    Object save(Long id,Map<String,Object> body,MultipartFile image)throws IOException;
    void delete(long id);
}
