package software.ulpgc.infrastructure.adapter.out.realtime;

import software.ulpgc.port.out.LiveRoomRegistry;
import software.ulpgc.domain.model.PlayerColor;
import software.ulpgc.domain.service.TurnPolicy;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

public class InMemoryLiveRoomRegistry implements LiveRoomRegistry {
    private final Map<String, List<SessionClient>> rooms = new ConcurrentHashMap<>();
    private final Map<String, PlayerColor> roomTurns = new ConcurrentHashMap<>();

    @Override
    public Optional<PlayerColor> connect(String roomName, SessionClient client) {
        List<SessionClient> players = rooms.computeIfAbsent(
                roomName, k -> Collections.synchronizedList(new ArrayList<>())
        );
        synchronized (players) {
            if (players.size() >= 2) {
                return Optional.empty();
            }
            players.add(client);
            PlayerColor color = players.size() == 1 ? PlayerColor.WHITE : PlayerColor.BLACK;
            roomTurns.putIfAbsent(roomName, TurnPolicy.initialTurn());
            return Optional.of(color);
        }
    }

    @Override
    public void disconnect(String roomName, SessionClient client) {
        List<SessionClient> players = rooms.get(roomName);
        if (players != null) {
            players.removeIf(p -> p.id().equals(client.id()) || p == client);
        }
    }

    @Override
    public int playerCount(String roomName) {
        List<SessionClient> players = rooms.get(roomName);
        return players == null ? 0 : players.size();
    }

    @Override
    public boolean exists(String roomName) {
        return rooms.containsKey(roomName);
    }

    @Override
    public PlayerColor toggleTurn(String roomName) {
        return roomTurns.compute(roomName, (k, current) -> TurnPolicy.nextTurn(current));
    }

    @Override
    public void broadcastToRoom(String roomName, String message) {
        List<SessionClient> players = rooms.get(roomName);
        if (players == null) {
            return;
        }
        synchronized (players) {
            for (SessionClient p : players) {
                if (p.isOpen()) {
                    p.send(message);
                }
            }
        }
    }

    @Override
    public void broadcastRoomStatus(String roomName) {
        int count = playerCount(roomName);
        boolean ready = count == 2;
        String statusMsg = String.format(
                "{\"type\":\"ROOM_STATUS\",\"players\":%d,\"ready\":%b}",
                count, ready
        );
        broadcastToRoom(roomName, statusMsg);
    }

    @Override
    public void removeRoomState(String roomName) {
        rooms.remove(roomName);
        roomTurns.remove(roomName);
    }
}