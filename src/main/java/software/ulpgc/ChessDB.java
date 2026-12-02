package software.ulpgc;

import java.sql.*;
import java.util.ArrayList;

public class ChessDB {
    private static final String dbPath = System.getenv().getOrDefault("DB_PATH", "./data/chess.db");
    private static final String url = "jdbc:sqlite:" + dbPath;
    private static Connection conn;
    public static void run() throws SQLException  {
        conn = DriverManager.getConnection(url);
    }

    public static ArrayList<Room> getRooms() throws SQLException {
        ArrayList<Room> r = new ArrayList<>();
        PreparedStatement s = conn.prepareStatement("SELECT * FROM rooms");
        ResultSet rs = s.executeQuery();

        while(rs.next()) {
            r.add(new Room(rs.getString("name"), rs.getString("owner")));
        }
        return r;
    }

    public static void addTest(int id) throws SQLException {
        PreparedStatement s = conn.prepareStatement("INSERT INTO test VALUES (?)");
        s.setInt(1, id);
        s.executeUpdate();
    }


}
