package software.ulpgc.port.out;

import software.ulpgc.domain.model.MatchResult;

public interface MatchRepository {
    void save(MatchResult match);
}