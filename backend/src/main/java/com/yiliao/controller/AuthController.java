package com.yiliao.controller;

import java.util.*;
import javax.servlet.http.*;
import com.yiliao.service.MenuService;
import com.yiliao.config.Problem;
import org.springframework.beans.factory.annotation.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class AuthController {
    @Autowired JdbcTemplate db;
    @Autowired MenuService menus;
    @Autowired BCryptPasswordEncoder encoder;
    @Value("${app.dashboard}") boolean dashboard;
    @Autowired AmapController amap;

    @PostMapping(value="/auth/login",consumes="application/json")
    public Map<String,Object> login(@RequestBody Map<String,String> input,HttpServletRequest request){
        var rows=db.queryForList("select u.id,u.username,u.password_hash,r.code from sys_user u join sys_role r on r.id=u.role_id where u.username=? and u.enabled=true and (r.code='ADMIN' or exists(select 1 from doctor d where d.user_id=u.id))",input.get("username"));
        String pass=input.get("password");
        if(rows.isEmpty()||pass==null||pass.getBytes(java.nio.charset.StandardCharsets.UTF_8).length>72||!encoder.matches(pass,(String)rows.get(0).get("password_hash")))
            throw new Problem(401,"AUTH","账号或密码错误");
        var u=rows.get(0);
        String role=u.get("code").toString();
        HttpSession s=request.getSession();
        request.changeSessionId();
        s.setAttribute("uid",u.get("id"));
        s.setAttribute("version",u.get("password_hash").toString().substring(0,29));
        s.setAttribute("active",System.currentTimeMillis());
        s.setAttribute("role",role);
        s.setAttribute("username",u.get("username"));
        var ctx=SecurityContextHolder.createEmptyContext();
        ctx.setAuthentication(new UsernamePasswordAuthenticationToken(u.get("username"),null,List.of(new SimpleGrantedAuthority("ROLE_"+role))));
        SecurityContextHolder.setContext(ctx);
        return Map.of("userId",u.get("id"),"role",role,"menus",menus.tree(((Number)s.getAttribute("uid")).longValue(),(String)s.getAttribute("role")),"idleSeconds",1800,
            "csrf",((CsrfToken)request.getAttribute(CsrfToken.class.getName())).getToken());
    }
    @GetMapping("/permissions")
    public Map<String,Object> permissions(HttpSession s,CsrfToken csrf){
        boolean admin="ADMIN".equals(s.getAttribute("role"));
        String displayName=admin?s.getAttribute("username").toString():
            db.queryForObject("select name from doctor where user_id=?",String.class,s.getAttribute("uid"));
        return Map.of("userId",s.getAttribute("uid"),"username",s.getAttribute("username"),"role",s.getAttribute("role"),
            "displayName",displayName,
            "csrf",csrf.getToken(),"data",Map.of("permissions",menus.tree(((Number)s.getAttribute("uid")).longValue(),(String)s.getAttribute("role")),"features",Map.of("dashboard",admin&&dashboard,"mapKey",amap.publicKey())));
    }
    @PostMapping("/auth/logout") @ResponseStatus(org.springframework.http.HttpStatus.NO_CONTENT)
    public void logout(HttpSession s){SecurityContextHolder.clearContext();s.invalidate();}

}
