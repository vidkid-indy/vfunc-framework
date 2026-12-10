// SPDX-License-Identifier: Apache-2.0
package vfunc.simplebackend.auth;

import jakarta.servlet.http.HttpSession;
import java.util.List;
import java.util.Map;
import org.springframework.context.annotation.Profile;
import org.springframework.session.FindByIndexNameSessionRepository;
import org.springframework.session.Session;
import org.springframework.stereotype.Component;

/**
 * Distributed session registry backed by Spring Session Redis ({@code redis} profile).
 * Password changes, role updates, or deletions invalidate every session of that user across all nodes.
 */
@Component
@Profile("redis")
public class RedisUserSessions implements UserSessions {

    private final FindByIndexNameSessionRepository<? extends Session> sessions;

    public RedisUserSessions(FindByIndexNameSessionRepository<? extends Session> sessions) {
        this.sessions = sessions;
    }

    @Override
    public void register(String userId, HttpSession session) {
        session.setAttribute(FindByIndexNameSessionRepository.PRINCIPAL_NAME_INDEX_NAME, userId);
    }

    @Override
    public void invalidateOthers(String userId, HttpSession keep) {
        String keepId = keep != null ? keep.getId() : null;
        Map<String, ? extends Session> found = sessions.findByPrincipalName(userId);
        for (String sessionId : found.keySet()) {
            if (keepId != null && keepId.equals(sessionId)) {
                continue;
            }
            sessions.deleteById(sessionId);
        }
    }

    @Override
    public List<String> usersOnline() {
        return List.of();
    }
}
