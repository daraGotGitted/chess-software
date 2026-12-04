package software.ulpgc.infrastructure.adapter.out.persistence;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

public class SqliteConnectionProvider {
    private final String url;

    public SqliteConnectionProvider() {
        String dbPath = System.getenv().getOrDefault("DB_PATH", "./data/chess.db");
        this.url = "jdbc:sqlite:" + dbPath;
    }

    public Connection getConnection() throws SQLException {
        return DriverManager.getConnection(url);
    }
}