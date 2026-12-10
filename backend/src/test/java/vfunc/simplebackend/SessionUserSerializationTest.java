// SPDX-License-Identifier: Apache-2.0
package vfunc.simplebackend;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.ObjectInputStream;
import java.io.ObjectOutputStream;
import java.util.List;
import org.junit.jupiter.api.Test;
import vfunc.simplebackend.auth.SessionUser;

/** Verifies SessionUser survives Java serialization used by Spring Session Redis. */
class SessionUserSerializationTest {

    @Test
    void sessionUserRoundTripsThroughSerialization() throws Exception {
        SessionUser original = new SessionUser("admin", "Admin", "admin@example.com", List.of("R_ADMIN", "R_USER"));
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        try (ObjectOutputStream out = new ObjectOutputStream(bytes)) {
            out.writeObject(original);
        }
        SessionUser restored;
        try (ObjectInputStream in = new ObjectInputStream(new ByteArrayInputStream(bytes.toByteArray()))) {
            restored = (SessionUser) in.readObject();
        }
        assertEquals(original, restored);
    }
}
