package software.ulpgc;

import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.JsonObject;
import io.javalin.Javalin;
import io.javalin.websocket.WsContext;

import java.time.Duration;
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

    private void broadcastRoomStatus(String roomId) {
        List<WsContext> players = rooms.get(roomId);
        int count = (players != null) ? players.size() : 0;
        boolean ready = count == 2;
        String statusMsg = String.format(
                "{\"type\":\"ROOM_STATUS\",\"players\":%d,\"ready\":%b}",
                count, ready
        );
        if (players != null) {
            for (WsContext p : players) {
                if (p.session.isOpen()) {
                    p.send(statusMsg);
                }
            }
        }
    }

    public void run() {
        Javalin.create(config -> {
            config.jetty.modifyWebSocketServletFactory(wsFactory -> {
                wsFactory.setIdleTimeout(Duration.ofMinutes(15));
            });

            config.routes.get("api/rooms", ctx -> {
                ArrayList<Room> r = ChessDB.getRooms();
                Gson g = new Gson();
                String json = g.toJson(r);
                ctx.status(200);
                ctx.result(json);
            });

            config.routes.post("api/rooms", ctx -> {
                String roomId = ctx.queryParam("room");
                String owner = ctx.queryParam("owner");
                ChessDB.addRoom(roomId, owner);
                ctx.status(200);
                ctx.result("Added");
            });

            config.routes.post("api/save", ctx -> {
                String roomId = ctx.queryParam("room");
                String owner = ctx.queryParam("owner");
                String user = ctx.queryParam("user");
                String winner = ctx.queryParam("winner");
                ChessDB.addMatch(roomId, owner, user, winner);
                ctx.status(200);
                ctx.result("Added");
            });

            config.routes.get("api/room/{roomId}", ctx -> {
                String roomId = ctx.pathParam("roomId");
                List<WsContext> players = rooms.get(roomId);
                ctx.contentType("application/json");
                if(players == null) {
                    ctx.status(404);
                    //ChessDB.removeRoom(roomId);
                    ctx.result(String.format("{\"msg\":\"Room %s no longer exists\"}", roomId));
                    return;
                }
                ctx.status(200);
                ctx.result(String.format("{\"msg\":\"%d\"}", players.size()));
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
                    broadcastRoomStatus(roomId);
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
                        ChessDB.removeRoom(roomId);
                        rooms.remove(roomId);
                        roomTurns.remove(roomId);
                    }
                });
            });
        }).start(8080);
    }
}
