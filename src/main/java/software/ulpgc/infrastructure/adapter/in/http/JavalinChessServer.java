package software.ulpgc.infrastructure.adapter.in.http;

import com.google.gson.Gson;
import io.javalin.Javalin;
import io.javalin.websocket.WsContext;
import software.ulpgc.port.in.CreateRoomUseCase;
import software.ulpgc.port.in.GameSessionPort;
import software.ulpgc.port.in.RoomQueryUseCase;
import software.ulpgc.port.in.SaveMatchUseCase;
import software.ulpgc.port.out.LiveRoomRegistry.SessionClient;
import software.ulpgc.domain.model.MatchResult;

import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

public class JavalinChessServer {
    private final int port;
    private final RoomQueryUseCase roomQueryUseCase;
    private final CreateRoomUseCase createRoomUseCase;
    private final SaveMatchUseCase saveMatchUseCase;
    private final GameSessionPort gameSessionPort;
    private final Gson gson = new Gson();
    private final Map<String, JavalinWsClient> clientsByContextId = new ConcurrentHashMap<>();

    public JavalinChessServer(
            int port,
            RoomQueryUseCase roomQueryUseCase,
            CreateRoomUseCase createRoomUseCase,
            SaveMatchUseCase saveMatchUseCase,
            GameSessionPort gameSessionPort
    ) {
        this.port = port;
        this.roomQueryUseCase = roomQueryUseCase;
        this.createRoomUseCase = createRoomUseCase;
        this.saveMatchUseCase = saveMatchUseCase;
        this.gameSessionPort = gameSessionPort;
    }

    public void start() {
        Javalin.create(config -> {
            config.jetty.modifyWebSocketServletFactory(wsFactory ->
                    wsFactory.setIdleTimeout(Duration.ofMinutes(15))
            );

            config.routes.get("api/rooms", ctx -> {
                ctx.status(200);
                ctx.result(gson.toJson(roomQueryUseCase.listRooms()));
            });

            config.routes.post("api/rooms", ctx -> {
                String roomId = ctx.queryParam("room");
                String owner = ctx.queryParam("owner");
                createRoomUseCase.createRoom(roomId, owner);
                ctx.status(200);
                ctx.result("Added");
            });

            config.routes.post("api/save", ctx -> {
                MatchResult match = new MatchResult(
                        ctx.queryParam("room"),
                        ctx.queryParam("owner"),
                        ctx.queryParam("user"),
                        ctx.queryParam("winner")
                );
                saveMatchUseCase.saveMatch(match);
                ctx.status(200);
                ctx.result("Added");
            });

            config.routes.get("api/room/{roomId}", ctx -> {
                String roomId = ctx.pathParam("roomId");
                ctx.contentType("application/json");
                roomQueryUseCase.activePlayerCount(roomId).ifPresentOrElse(
                        count -> {
                            ctx.status(200);
                            ctx.result(String.format("{\"msg\":\"%d\"}", count));
                        },
                        () -> {
                            ctx.status(404);
                            ctx.result(String.format("{\"msg\":\"Room %s no longer exists\"}", roomId));
                        }
                );
            });

            config.routes.ws("ws/room/{roomId}", ws -> {
                ws.onConnect(ctx -> {
                    String roomId = ctx.pathParam("roomId");
                    JavalinWsClient client = new JavalinWsClient(ctx);
                    clientsByContextId.put(ctx.sessionId(), client);
                    gameSessionPort.onPlayerConnect(roomId, client);
                });

                ws.onMessage(ctx -> {
                    String roomId = ctx.pathParam("roomId");
                    gameSessionPort.onMessage(roomId, ctx.message());
                });

                ws.onClose(ctx -> {
                    String roomId = ctx.pathParam("roomId");
                    JavalinWsClient client = clientsByContextId.remove(ctx.sessionId());
                    if (client != null) {
                        gameSessionPort.onPlayerDisconnect(roomId, client);
                    }
                });
            });
        }).start(port);
    }

    private static final class JavalinWsClient implements SessionClient {
        private final WsContext ctx;

        private JavalinWsClient(WsContext ctx) {
            this.ctx = ctx;
        }

        @Override
        public String id() {
            return ctx.sessionId();
        }

        @Override
        public boolean isOpen() {
            return ctx.session.isOpen();
        }

        @Override
        public void send(String message) {
            ctx.send(message);
        }

        @Override
        public void close() {
            ctx.closeSession();
        }
    }
}