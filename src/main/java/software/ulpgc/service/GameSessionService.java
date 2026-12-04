package software.ulpgc.service;

import software.ulpgc.port.in.GameSessionPort;
import software.ulpgc.port.out.LiveRoomRegistry;
import software.ulpgc.port.out.LiveRoomRegistry.SessionClient;
import software.ulpgc.port.out.RoomRepository;
import software.ulpgc.domain.model.PlayerColor;

import java.util.Optional;

public class GameSessionService implements GameSessionPort {
    private final LiveRoomRegistry liveRoomRegistry;
    private final RoomRepository roomRepository;

    public GameSessionService(LiveRoomRegistry liveRoomRegistry, RoomRepository roomRepository) {
        this.liveRoomRegistry = liveRoomRegistry;
        this.roomRepository = roomRepository;
    }

    @Override
    public void onPlayerConnect(String roomName, SessionClient client) {
        Optional<PlayerColor> assigned = liveRoomRegistry.connect(roomName, client);
        if (assigned.isEmpty()) {
            client.send("{\"type\":\"ERROR\",\"message\":\"Full\"}");
            client.close();
            return;
        }
        client.send(String.format("{\"type\":\"ASSIGN_COLOR\",\"color\":\"%s\"}", assigned.get().wireValue()));
        liveRoomRegistry.broadcastRoomStatus(roomName);
    }

    @Override
    public void onMessage(String roomName, String rawMessage) {
        liveRoomRegistry.toggleTurn(roomName);
        liveRoomRegistry.broadcastToRoom(roomName, rawMessage);
    }

    @Override
    public void onPlayerDisconnect(String roomName, SessionClient client) {
        liveRoomRegistry.disconnect(roomName, client);
        if (liveRoomRegistry.playerCount(roomName) == 0) {
            liveRoomRegistry.removeRoomState(roomName);
            roomRepository.deleteByName(roomName);
        } else {
            liveRoomRegistry.broadcastRoomStatus(roomName);
        }
    }
}