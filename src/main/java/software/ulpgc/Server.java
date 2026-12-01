package software.ulpgc;

import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.JsonObject;
import io.javalin.Javalin;
import io.javalin.websocket.WsContext;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

public class Server {
    public Server() {
    }

    private final Map<String, List<WsContext>> rooms = new ConcurrentHashMap<>();
    private final Map<String, String> roomTurns = new ConcurrentHashMap<>();

    public void run() {
        Javalin.create(config -> {
            config.routes.get("api/test", ctx -> {
                ctx.status(200);
                ctx.result("Hello World");
            });

            config.routes.ws("ws/room/{roomId}", ws -> {
                ws.onConnect(ctx -> {
                    String roomId = ctx.pathParam("roomId");
                    rooms.putIfAbsent(roomId, Collections.synchronizedList(new ArrayList<>()));
                    List<WsContext> players = rooms.get(roomId);

                    if(players.size() >= 2) {
                        ctx.send("{\"type\":\"ERROR\",\"message\":\"Full\"}");
                        ctx.closeSession();
                        return;
                    }

                    players.add(ctx);
                    String assignedColor = (players.size() == 1) ? "white" : "black";
                    roomTurns.putIfAbsent(roomId, "white");

                    ctx.send(String.format("{\"type\":\"ASSIGN_COLOR\",\"color\":\"%s\"}", assignedColor));
                });

                ws.onMessage(ctx -> {
                    String roomId = ctx.pathParam("roomId");
                    String msg = ctx.message();
                    JsonObject msgJSON = new Gson().fromJson(msg, JsonObject.class);
                    String cTurn = roomTurns.get(roomId);
                    String nTurn = cTurn.equals("white") ? "black" : "white";

                    roomTurns.put(roomId, nTurn);

                    for (WsContext player : rooms.getOrDefault(roomId, List.of())) {
                        if (player.session.isOpen()) {
                            player.send(msg);
                        }
                    }
                });

                ws.onClose(ctx -> {
                    String roomId = ctx.pathParam("roomId");
                    List<WsContext> players = rooms.get(roomId);
                    if (players != null) {
                        players.remove(ctx);
                        if (players.isEmpty()) {
                            rooms.remove(roomId);
                            roomTurns.remove(roomId);
                        }
                    }
                });
            });
        }).start(8080);
    }
}
