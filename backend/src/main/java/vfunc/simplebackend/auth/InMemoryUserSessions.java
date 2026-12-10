// SPDX-License-Identifier: Apache-2.0
package vfunc.simplebackend.auth;

import jakarta.servlet.http.HttpSession;
import jakarta.servlet.http.HttpSessionEvent;
import jakarta.servlet.http.HttpSessionListener;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;
import vfunc.simplebackend.common.Resettable;

/**
 * In-memory session registry for standalone mode (single process, no Redis required).
 */
@Component
@Profile("!redis")
public class InMemoryUserSessions implements UserSessions, HttpSessionListener, Resettable {

    private static final String USER = "simplebackend.user";

    private final Map<String, Set<HttpSession>> byUser = new ConcurrentHashMap<>();

    @Override
    public void register(String userId, HttpSession session) {
        session.setAttribute(USER, userId);
        byUser.computeIfAbsent(userId, k -> ConcurrentHashMap.newKeySet()).add(session);
    }

    @Override
    public void invalidateOthers(String userId, HttpSession keep) {
        Set<HttpSession> all = byUser.get(userId);
        if (all == null) {
            return;
        }
        for (HttpSession s : new ArrayList<>(all)) {
            if (keep != null && s == keep) {
                continue;
            }
            all.remove(s);
            try {
                s.invalidate();
            } catch (IllegalStateException alreadyGone) {
                // the session had ended already
            }
        }
    }

    @Override
    public List<String> usersOnline() {
        return new ArrayList<>(byUser.keySet());
    }

    @Override
    public void sessionDestroyed(HttpSessionEvent event) {
        Object userId = event.getSession().getAttribute(USER);
        if (userId != null) {
            Set<HttpSession> all = byUser.get(userId.toString());
            if (all != null) {
                all.remove(event.getSession());
            }
        }
    }

    /** For the e2e profile: every session ends (the data under them was replaced). */
    @Override
    public void reset() {
        for (String userId : new ArrayList<>(byUser.keySet())) {
            invalidateOthers(userId, null);
        }
        byUser.clear();
    }
}
