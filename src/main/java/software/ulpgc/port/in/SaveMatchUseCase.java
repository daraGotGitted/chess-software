package software.ulpgc.port.in;

import software.ulpgc.domain.model.MatchResult;

public interface SaveMatchUseCase {
    void saveMatch(MatchResult match);
}