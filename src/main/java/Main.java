import software.ulpgc.ChessDB;
import software.ulpgc.Room;
import software.ulpgc.Server;

import java.sql.SQLException;
import java.util.ArrayList;

public class Main {
    static void main() throws SQLException {
        Server s = new Server();
        s.run();
        ChessDB.run();

        ArrayList<Room> r = ChessDB.getRooms();
        for(Room room : r) {
            ChessDB.removeRoom(room.name());
        }
    }
}
