package com.yiliao.config;

import javax.servlet.*;
import javax.servlet.http.*;
import java.io.IOException;
import java.util.*;
import org.springframework.context.annotation.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.csrf.CsrfFilter;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;
import static org.springframework.http.HttpMethod.*;

@Configuration
public class SecurityConfig {
    static void deny(HttpServletResponse r,int status)throws IOException {
        r.setStatus(status);
        r.setContentType("application/json;charset=UTF-8");
        r.getWriter().print(status==401?"{\"code\":\"LOGIN\",\"message\":\"请重新登录\"}":"{\"code\":\"DENIED\",\"message\":\"无操作权限或令牌失效\"}");
    }
    @Bean SecurityFilterChain chain(HttpSecurity http,JdbcTemplate db)throws Exception {
        http.formLogin().disable().httpBasic().disable().logout().disable().requestCache().disable()
            .csrf().ignoringAntMatchers("/api/auth/login").and()
            .exceptionHandling().authenticationEntryPoint((q,r,e)->deny(r,401))
            .accessDeniedHandler((q,r,e)->deny(r,403)).and()
            .authorizeRequests().antMatchers("/api/auth/login","/error").permitAll()
            .antMatchers("/api/auth/logout").authenticated()
            .antMatchers(GET,"/api/me").hasRole("DOCTOR")
            .antMatchers(PUT,"/api/me/username","/api/me/password").hasRole("DOCTOR")
            .antMatchers("/api/doctors","/api/doctors/**","/api/hospitals/**","/api/departments/**","/api/dashboard").hasRole("ADMIN")
            .antMatchers(GET,"/api/**").authenticated().antMatchers("/api/**").hasRole("ADMIN")
            .anyRequest().permitAll();
        // 只在会话中保存摘要的随机版本标记，密码变更后所有旧会话立即拒绝访问。
        http.addFilterBefore(new OncePerRequestFilter(){
            protected void doFilterInternal(HttpServletRequest q,HttpServletResponse r,FilterChain chain)throws IOException,ServletException{
                String path=q.getServletPath();
                if(path.startsWith("/api/")&&!path.equals("/api/auth/login")){
                    HttpSession s=q.getSession(false);
                    if(s==null||s.getAttribute("uid")==null||SecurityContextHolder.getContext().getAuthentication()==null||
                        System.currentTimeMillis()-(Long)s.getAttribute("active")>=1800000L||
                        db.queryForObject("select count(*) from sys_user u join sys_role r on r.id=u.role_id where u.id=? and u.enabled=true and LEFT(u.password_hash,29)=? and r.code=? and (r.code='ADMIN' or exists(select 1 from doctor d where d.user_id=u.id))",Long.class,s.getAttribute("uid"),s.getAttribute("version"),s.getAttribute("role"))==0){
                        SecurityContextHolder.clearContext();
                        if(s!=null)s.invalidate();
                        deny(r,401);
                        return;
                    }
                    s.setAttribute("active",System.currentTimeMillis());
                }
                chain.doFilter(q,r);
            }
        },CsrfFilter.class);
        return http.build();
    }
}
