package com.yiliao.controller;

import java.net.URI;
import java.net.http.*;
import java.time.Duration;
import java.io.IOException;
import javax.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/_AMapService")
public class AmapController {
    private final HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(4)).build();
    private final String key;
    private final String securityCode;

    public AmapController(@Value("${app.map-key}") String key,
                          @Value("${app.map-security-code}") String code) {
        this.key = key.trim();
        this.securityCode = code.trim();
    }

    String publicKey() {
        return key.matches("[a-zA-Z0-9]{32}") && securityCode.matches("[a-zA-Z0-9]{32}") ? key : "";
    }

    // Only forward JS API requests for the map and place search, never session headers.
    @GetMapping({"/v3/log/init","/v3/place/text","/v5/place/text","/v3/geocode/regeo","/v3/place/around","/v5/place/around","/v4/map/styles","/v3/config/district"})
    public ResponseEntity<byte[]> forward(HttpServletRequest request) {
        String query = request.getQueryString();
        if (publicKey().isEmpty() || query == null || query.length() > 6000 ||
            !key.equals(request.getParameter("key")) || request.getParameterValues("key").length != 1 ||
            request.getParameterMap().keySet().stream().anyMatch("jscode"::equalsIgnoreCase)) {
            return ResponseEntity.badRequest().build();
        }
        String path = request.getServletPath().substring("/api/_AMapService".length());
        String host = path.equals("/v4/map/styles") ? "webapi.amap.com" : "restapi.amap.com";
        try {
            URI uri = URI.create("https://" + host + path + "?" + query + "&jscode=" + securityCode);
            HttpRequest.Builder builder = HttpRequest.newBuilder(uri).timeout(Duration.ofSeconds(8));
            String ref = request.getHeader("Referer");
            if (ref != null) {
                URI origin = URI.create(ref);
                if (origin.getHost() != null && origin.getHost().equalsIgnoreCase(request.getServerName())
                    && ("https".equals(origin.getScheme()) || "http".equals(origin.getScheme()))) {
                    builder.header("Referer",origin.resolve("/").toString());
                }
            }
            HttpRequest req = builder.GET().build();
            HttpResponse<byte[]> upstream = client.send(req, HttpResponse.BodyHandlers.ofByteArray());
            if (upstream.statusCode() != 200) return ResponseEntity.status(502).build();
            String type = upstream.headers().firstValue("content-type").orElse("application/json");
            if (type.toLowerCase(java.util.Locale.ROOT).contains("html")) return ResponseEntity.status(502).build();
            // The SDK loads JSONP responses as scripts. Spring Security enforces nosniff.
            String callback = request.getParameter("callback");
            if (callback != null && callback.matches("[a-zA-Z_$][a-zA-Z0-9_$.]{0,160}")) {
                String payload = new String(upstream.body(),java.nio.charset.StandardCharsets.UTF_8).stripLeading();
                if (payload.startsWith(callback+"(") || payload.startsWith(callback+" && "+callback+"("))
                    type = "application/javascript;charset=UTF-8";
            }
            return ResponseEntity.ok().header("Content-Type", type).header("Cache-Control","no-store").body(upstream.body());
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            return ResponseEntity.status(503).build();
        } catch (IllegalArgumentException | IOException ex) {
            return ResponseEntity.status(502).build();
        }
    }
}
