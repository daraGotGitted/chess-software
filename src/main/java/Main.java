import software.ulpgc.ChessDB;
import software.ulpgc.Server;

import java.sql.SQLException;

public class Main {
    static void main() throws SQLException {
        Server s = new Server();
        s.run();
        ChessDB.run();
        ChessDB.addTest(4);
    }
}
