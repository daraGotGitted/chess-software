package software.ulpgc.service;

import software.ulpgc.port.in.CreateRoomUseCase;
import software.ulpgc.port.in.SaveMatchUseCase;
import software.ulpgc.port.out.MatchRepository;
import software.ulpgc.port.out.RoomRepository;
import software.ulpgc.domain.model.MatchResult;
import software.ulpgc.domain.model.Room;

public class RoomCommandService implements CreateRoomUseCase, SaveMatchUseCase {
    private final RoomRepository roomRepository;
    private final MatchRepository matchRepository;

    public RoomCommandService(RoomRepository roomRepository, MatchRepository matchRepository) {
        this.roomRepository = roomRepository;
        this.matchRepository = matchRepository;
    }

    @Override
    public void createRoom(String roomName, String owner) {
        roomRepository.save(new Room(roomName, owner));
    }

    @Override
    public void saveMatch(MatchResult match) {
        matchRepository.save(match);
    }
}