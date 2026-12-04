import software.ulpgc.service.GameSessionService;
import software.ulpgc.service.RoomCommandService;
import software.ulpgc.service.RoomQueryService;
import software.ulpgc.domain.model.Room;
import software.ulpgc.infrastructure.adapter.in.http.JavalinChessServer;
import software.ulpgc.infrastructure.adapter.out.persistence.SqliteConnectionProvider;
import software.ulpgc.infrastructure.adapter.out.persistence.SqliteMatchRepository;
import software.ulpgc.infrastructure.adapter.out.persistence.SqliteRoomRepository;
import software.ulpgc.infrastructure.adapter.out.realtime.InMemoryLiveRoomRegistry;

import java.util.List;

public class Main {
    public static void main(String[] args) {
        SqliteConnectionProvider connectionProvider = new SqliteConnectionProvider();
        SqliteRoomRepository roomRepository = new SqliteRoomRepository(connectionProvider);
        SqliteMatchRepository matchRepository = new SqliteMatchRepository(connectionProvider);
        InMemoryLiveRoomRegistry liveRoomRegistry = new InMemoryLiveRoomRegistry();

        List<Room> existingRooms = roomRepository.findAll();
        for (Room room : existingRooms) {
            roomRepository.deleteByName(room.name());
        }

        RoomQueryService roomQueryService = new RoomQueryService(roomRepository, liveRoomRegistry);
        RoomCommandService roomCommandService = new RoomCommandService(roomRepository, matchRepository);
        GameSessionService gameSessionService = new GameSessionService(liveRoomRegistry, roomRepository);

        JavalinChessServer server = new JavalinChessServer(
                8080,
                roomQueryService,
                roomCommandService,
                roomCommandService,
                gameSessionService
        );
        server.start();
    }
}