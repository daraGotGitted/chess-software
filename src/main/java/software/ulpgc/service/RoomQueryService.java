package software.ulpgc.service;

import software.ulpgc.port.in.RoomQueryUseCase;
import software.ulpgc.port.out.LiveRoomRegistry;
import software.ulpgc.port.out.RoomRepository;
import software.ulpgc.domain.model.Room;

import java.util.List;
import java.util.Optional;

public class RoomQueryService implements RoomQueryUseCase {
    private final RoomRepository roomRepository;
    private final LiveRoomRegistry liveRoomRegistry;

    public RoomQueryService(RoomRepository roomRepository, LiveRoomRegistry liveRoomRegistry) {
        this.roomRepository = roomRepository;
        this.liveRoomRegistry = liveRoomRegistry;
    }

    @Override
    public List<Room> listRooms() {
        return roomRepository.findAll();
    }

    @Override
    public Optional<Integer> activePlayerCount(String roomName) {
        if (!liveRoomRegistry.exists(roomName)) {
            return Optional.empty();
        }
        return Optional.of(liveRoomRegistry.playerCount(roomName));
    }
}