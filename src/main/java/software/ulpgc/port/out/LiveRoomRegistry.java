package software.ulpgc.port.out;

import software.ulpgc.domain.model.PlayerColor;
import java.util.Optional;

public interface LiveRoomRegistry {
    interface SessionClient {
        String id();
        boolean isOpen();
        void send(String message);
        void close();
    }

    Optional<PlayerColor> connect(String roomName, SessionClient client);
    void disconnect(String roomName, SessionClient client);
    int playerCount(String roomName);
    boolean exists(String roomName);
    PlayerColor toggleTurn(String roomName);
    void broadcastToRoom(String roomName, String message);
    void broadcastRoomStatus(String roomName);
    void removeRoomState(String roomName);
}