package software.ulpgc;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.SQLException;

public class ChessDB {
    private static final String dbPath = System.getenv().getOrDefault("DB_PATH", "./data/chess.db");
    private static final String url = "jdbc:sqlite:" + dbPath;
    private static Connection conn;
    public static void run() throws SQLException  {
        conn = DriverManager.getConnection(url);
    }

    public static void addTest(int id) throws SQLException {
        PreparedStatement s = conn.prepareStatement("INSERT INTO test VALUES (?)");
        s.setInt(1, id);
        s.executeUpdate();
    }
}
