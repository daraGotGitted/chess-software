package software.ulpgc.domain.service;

import software.ulpgc.domain.model.PlayerColor;

public final class TurnPolicy {
    private TurnPolicy() {
    }

    public static PlayerColor initialTurn() {
        return PlayerColor.WHITE;
    }

    public static PlayerColor nextTurn(PlayerColor current) {
        return current == null ? PlayerColor.WHITE : current.opposite();
    }
}