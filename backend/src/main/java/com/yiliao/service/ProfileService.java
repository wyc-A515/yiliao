package com.yiliao.service;

import com.yiliao.config.Problem;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.Set;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProfileService {
    private final JdbcTemplate db;
    private final BCryptPasswordEncoder encoder;

    public ProfileService(JdbcTemplate db, BCryptPasswordEncoder encoder) {
        this.db = db;
        this.encoder = encoder;
    }

    public record Profile(String username, String name, String doctorNo, String title,
                          String cityName, String hospitalName, String departmentName) {}

    public Profile get(Number uid) {
        return db.queryForObject("""
            SELECT u.username, d.name, d.doctor_no, d.title,
                   c.name, h.name, COALESCE(dept.name,d.department)
            FROM sys_user u JOIN doctor d ON d.user_id=u.id JOIN city c ON c.id=d.city_id
            LEFT JOIN department dept ON dept.id=d.department_id
            LEFT JOIN hospital h ON h.id=dept.hospital_id
            WHERE u.id=? AND u.enabled=true
            """, (row, index) -> new Profile(row.getString(1), row.getString(2), row.getString(3),
                row.getString(4), row.getString(5), row.getString(6), row.getString(7)), uid);
    }

    private String password(Object input, String field) {
        if (!(input instanceof String value) || value.isBlank() || value.getBytes(StandardCharsets.UTF_8).length>72)
            throw Problem.invalid(field, "密码不能为空或超过 72 字节");
        return value;
    }

    @Transactional
    public void change(Number uid, String version, String kind, Map<String,Object> input) {
        boolean rename = kind.equals("username");
        if (!input.keySet().equals(Set.of("currentPassword", rename ? "username" : "newPassword")))
            throw Problem.invalid("request", "请只提交当前密码和本次要修改的内容");
        String current = password(input.get("currentPassword"), "currentPassword");
        var accounts = db.queryForList("""
            SELECT username,password_hash FROM sys_user
            WHERE id=? AND enabled=true FOR UPDATE
            """, uid);
        if (accounts.isEmpty() || !accounts.get(0).get("password_hash").toString().startsWith(version))
            throw new Problem(401,"LOGIN","请重新登录");
        var account = accounts.get(0);
        if (!encoder.matches(current, (String) account.get("password_hash")))
            throw Problem.invalid("currentPassword", "当前密码不正确");

        if (rename) {
            if (!(input.get("username") instanceof String value) || value.isBlank())
                throw Problem.invalid("username", "请填写新登录名");
            String name = value.strip();
            if (name.codePointCount(0,name.length())>64 || name.chars().anyMatch(Character::isISOControl))
                throw Problem.invalid("username", "登录名不能超过 64 个字符或包含控制字符");
            if (name.equals(account.get("username"))) throw Problem.invalid("username","新登录名与当前登录名相同");
            try {
                // 沿用登录会话的版本校验机制。密码不变，重新生成的盐使旧会话失效。
                db.update("UPDATE sys_user SET username=?,password_hash=? WHERE id=?", name, encoder.encode(current), uid);
            } catch (DuplicateKeyException e) {
                Problem conflict = new Problem(409,"DUPLICATE","登录名已被使用，请换一个");
                conflict.body.put("field","username");
                throw conflict;
            }
        } else {
            String next = password(input.get("newPassword"), "newPassword");
            if (next.equals(current)) throw Problem.invalid("newPassword", "新密码不能与当前密码相同");
            db.update("UPDATE sys_user SET password_hash=? WHERE id=?", encoder.encode(next), uid);
        }
    }
}
