package software.ulpgc.domain.model;

public enum PlayerColor {
    WHITE("white"),
    BLACK("black");

    private final String wireValue;

    PlayerColor(String wireValue) {
        this.wireValue = wireValue;
    }

    public String wireValue() {
        return wireValue;
    }

    public PlayerColor opposite() {
        return this == WHITE ? BLACK : WHITE;
    }
}