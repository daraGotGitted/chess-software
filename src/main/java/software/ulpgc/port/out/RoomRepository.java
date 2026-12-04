package software.ulpgc.port.out;

import software.ulpgc.domain.model.Room;
import java.util.List;

public interface RoomRepository {
    List<Room> findAll();
    void save(Room room);
    void deleteByName(String name);
}