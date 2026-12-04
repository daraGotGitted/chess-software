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

    public static void addRoom(String roomId, String owner) throws SQLException {
        PreparedStatement s = conn.prepareStatement("INSERT INTO rooms(name, owner) VALUES (?, ?)");
        s.setString(1, roomId);
        s.setString(2, owner);
        s.executeUpdate();
    }

    public static void removeRoom(String roomId) throws SQLException {
        PreparedStatement s = conn.prepareStatement("DELETE FROM rooms WHERE name=(?)");
        s.setString(1, roomId);
        s.executeUpdate();
    }

    public static void addMatch(String roomId, String owner, String user, String winner) throws SQLException {
        PreparedStatement s = conn.prepareStatement("INSERT INTO matches(name, owner, opp, winner) VALUES (?, ?, ?, ?)");
        s.setString(1, roomId);
        s.setString(2, owner);
        s.setString(3, user);
        s.setString(4, winner);
        s.executeUpdate();
    }
}
