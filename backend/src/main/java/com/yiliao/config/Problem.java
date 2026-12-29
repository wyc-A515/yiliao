package com.yiliao.config;

import java.util.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.web.multipart.MultipartException;
import org.springframework.web.bind.ServletRequestBindingException;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

public class Problem extends RuntimeException {
    final int status;
    public final Map<String,Object> body=new LinkedHashMap<>();
    public Problem(int status,String code,String message){
        super(message);
        this.status=status;
        body.put("code",code);
        body.put("message",message);
    }
    public static Problem invalid(String field,String message){
        Problem p=new Problem(400,"INVALID",message);
        p.body.put("field",field);
        return p;
    }
    public static Problem missing(){return new Problem(404,"NOT_FOUND","记录不存在");}
    public static Problem conflict(){return new Problem(409,"CONFLICT","编号、账号或关联记录冲突，请刷新后重试");}
}

@RestControllerAdvice
class Errors {
    @ExceptionHandler(Problem.class)
    ResponseEntity<?> problem(Problem e){return ResponseEntity.status(e.status).body(e.body);}
    @ExceptionHandler(DataIntegrityViolationException.class)
    ResponseEntity<?> conflict(){return problem(Problem.conflict());}
    @ExceptionHandler(MultipartException.class)
    ResponseEntity<?> size(){return problem(new Problem(413,"TOO_LARGE","图片不能超过 5 MB"));}
    @ExceptionHandler({HttpMessageNotReadableException.class,ServletRequestBindingException.class,MethodArgumentTypeMismatchException.class})
    ResponseEntity<?> bad(){return problem(Problem.invalid("request","请求格式错误或参数重复"));}
    @ExceptionHandler(org.springframework.web.HttpMediaTypeNotSupportedException.class)
    ResponseEntity<?> unsupported(){return problem(new Problem(415,"MEDIA_TYPE","请求格式不支持，请检查提交方式"));}
    @ExceptionHandler(org.springframework.web.HttpRequestMethodNotSupportedException.class)
    ResponseEntity<?> method(){return problem(new Problem(405,"METHOD","不支持该操作"));}
    @ExceptionHandler(Exception.class)
    ResponseEntity<?> failure(Exception e){
        String id=UUID.randomUUID().toString().substring(0,8);
        System.err.println(id+" "+e.getClass().getName()+" "+Arrays.stream(e.getStackTrace()).filter(x->x.getClassName().startsWith("com.yiliao")).findFirst());
        return problem(new Problem(500,"INTERNAL","操作失败，错误编号 "+id));
    }
}
