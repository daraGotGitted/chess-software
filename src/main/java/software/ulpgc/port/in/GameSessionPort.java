package software.ulpgc.port.in;

import software.ulpgc.port.out.LiveRoomRegistry.SessionClient;

public interface GameSessionPort {
    void onPlayerConnect(String roomName, SessionClient client);
    void onMessage(String roomName, String rawMessage);
    void onPlayerDisconnect(String roomName, SessionClient client);
}