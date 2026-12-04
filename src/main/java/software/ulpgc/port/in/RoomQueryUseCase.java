package software.ulpgc.port.in;

import software.ulpgc.domain.model.Room;
import java.util.List;
import java.util.Optional;

public interface RoomQueryUseCase {
    List<Room> listRooms();
    Optional<Integer> activePlayerCount(String roomName);
}