// SPDX-License-Identifier: Apache-2.0
package vfunc.simplebackend.auth;

import jakarta.servlet.http.HttpSession;
import java.util.List;

/**
 * Tracks which sessions belong to which user, so that a password change, role change, or account
 * removal ends the user's other sessions. Backed by memory in standalone mode and by Spring Session
 * Redis when the {@code redis} profile is active.
 */
public interface UserSessions {

    void register(String userId, HttpSession session);

    /** Ends every session of the user except {@code keep} (or all of them when {@code keep} is null). */
    void invalidateOthers(String userId, HttpSession keep);

    List<String> usersOnline();
}
