package software.ulpgc.infrastructure.adapter.out.persistence;

import software.ulpgc.port.out.RoomRepository;
import software.ulpgc.domain.model.Room;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

public class SqliteRoomRepository implements RoomRepository {
    private final SqliteConnectionProvider connectionProvider;

    public SqliteRoomRepository(SqliteConnectionProvider connectionProvider) {
        this.connectionProvider = connectionProvider;
    }

    @Override
    public List<Room> findAll() {
        List<Room> rooms = new ArrayList<>();
        String sql = "SELECT name, owner FROM rooms";
        try (Connection conn = connectionProvider.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                rooms.add(new Room(rs.getString("name"), rs.getString("owner")));
            }
            return rooms;
        } catch (SQLException e) {
            throw new IllegalStateException("Error loading rooms from SQLite", e);
        }
    }

    @Override
    public void save(Room room) {
        String sql = "INSERT INTO rooms(name, owner) VALUES (?, ?)";
        try (Connection conn = connectionProvider.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, room.name());
            ps.setString(2, room.owner());
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new IllegalStateException("Error saving room in SQLite", e);
        }
    }

    @Override
    public void deleteByName(String name) {
        String sql = "DELETE FROM rooms WHERE name = ?";
        try (Connection conn = connectionProvider.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, name);
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new IllegalStateException("Error deleting room in SQLite", e);
        }
    }
}