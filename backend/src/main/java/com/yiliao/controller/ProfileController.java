package com.yiliao.controller;

import com.yiliao.config.Problem;
import com.yiliao.service.ProfileService;
import java.util.Map;
import javax.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/me")
public class ProfileController {
    private final ProfileService profiles;

    public ProfileController(ProfileService profiles) {
        this.profiles = profiles;
    }

    @GetMapping
    public ProfileService.Profile profile(HttpSession session, @RequestParam Map<String,String> params) {
        if (!params.isEmpty()) throw Problem.invalid("request", "仅可查看本人资料");
        return profiles.get((Number) session.getAttribute("uid"));
    }

    @PutMapping("/{kind:username|password}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void change(@PathVariable String kind, @RequestBody Map<String,Object> input,
                       @RequestParam Map<String,String> params, HttpSession session) {
        if (!params.isEmpty()) throw Problem.invalid("request", "仅可修改本人账号");
        profiles.change((Number) session.getAttribute("uid"), (String) session.getAttribute("version"), kind, input);
        SecurityContextHolder.clearContext();
        session.invalidate();
    }
}
