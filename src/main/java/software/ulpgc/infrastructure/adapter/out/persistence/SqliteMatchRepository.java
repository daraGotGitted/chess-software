package software.ulpgc.infrastructure.adapter.out.persistence;

import software.ulpgc.port.out.MatchRepository;
import software.ulpgc.domain.model.MatchResult;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.SQLException;

public class SqliteMatchRepository implements MatchRepository {
    private final SqliteConnectionProvider connectionProvider;

    public SqliteMatchRepository(SqliteConnectionProvider connectionProvider) {
        this.connectionProvider = connectionProvider;
    }

    @Override
    public void save(MatchResult match) {
        String sql = "INSERT INTO matches(name, owner, opp, winner) VALUES (?, ?, ?, ?)";
        try (Connection conn = connectionProvider.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, match.roomName());
            ps.setString(2, match.owner());
            ps.setString(3, match.opponent());
            ps.setString(4, match.winner());
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new IllegalStateException("Error saving match in SQLite", e);
        }
    }
}