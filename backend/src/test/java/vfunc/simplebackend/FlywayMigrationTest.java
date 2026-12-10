// SPDX-License-Identifier: Apache-2.0
package vfunc.simplebackend;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;

/** Verifies Flyway applied V1__init_schema.sql and recorded it in flyway_schema_history. */
@SpringBootTest
class FlywayMigrationTest {

    @Autowired
    JdbcTemplate jdbc;

    @Test
    void migrationsAreRecordedAndTablesExist() {
        Integer applied = jdbc.queryForObject(
                "SELECT COUNT(*) FROM flyway_schema_history WHERE version IN ('1', '2') AND success = TRUE",
                Integer.class);
        assertEquals(2, applied, "V1 and V2 Flyway migrations must be recorded as successful");
        Integer roles = jdbc.queryForObject("SELECT COUNT(*) FROM tb_roles", Integer.class);
        assertTrue(roles != null && roles >= 3, "base roles must be seeded after Flyway migration");
        Integer files = jdbc.queryForObject("SELECT COUNT(*) FROM tb_files", Integer.class);
        assertTrue(files != null && files >= 0, "tb_files table must exist");
    }
}
