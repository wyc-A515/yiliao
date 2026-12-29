package com.yiliao.config;

import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.nio.file.Path;

/** 仅为本机开发启动独立实例。部署和测试环境由各自的配置提供数据库。 */
public final class LocalMySql {
    private LocalMySql() {}

    public static void startIfConfigured(Environment env) {
        if (!env.acceptsProfiles(Profiles.of("mysql-local"))) return;
        String binary = env.getProperty("app.mysql-bin");
        if (binary == null || !env.getRequiredProperty("spring.datasource.url")
                .startsWith("jdbc:mysql://127.0.0.1:3307/yiliao?") || listening()) return;

        Path home = Path.of(System.getProperty("user.home"), "AppData", "Local", "YiliaoMySQL");
        try {
            Process server = new ProcessBuilder(binary, "--defaults-file=" + home.resolve("my.ini"))
                    .directory(home.toFile()).redirectOutput(ProcessBuilder.Redirect.DISCARD)
                    .redirectError(ProcessBuilder.Redirect.DISCARD).start();
            for (int attempt = 0; attempt < 100; attempt++) {
                Thread.sleep(200);
                if (listening()) return;
                if (!server.isAlive()) break;
            }
            throw new IllegalStateException("本机 MySQL 未就绪，请查看 " + home.resolve("mysql.err"));
        } catch (IOException e) {
            throw new IllegalStateException("无法启动本机 MySQL，请检查 " + binary, e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("本机 MySQL 启动中断", e);
        }
    }

    private static boolean listening() {
        try (Socket socket = new Socket()) {
            socket.connect(new InetSocketAddress("127.0.0.1", 3307), 250);
            return true;
        } catch (IOException e) {
            return false;
        }
    }
}
