package software.ulpgc;

import io.javalin.Javalin;

public class Server {
    public Server() {
    }

    public void run() {
        Javalin.create(config -> {
            config.routes.get("/", ctx -> ctx.result("Hello World"));
        }).start(8080);
    }
}
