package software.ulpgc.domain.model;

public record MatchResult(String roomName, String owner, String opponent, String winner) {
    public MatchResult {
        if (roomName == null || roomName.isBlank()) {
            throw new IllegalArgumentException("Room name must not be blank");
        }
    }
}
