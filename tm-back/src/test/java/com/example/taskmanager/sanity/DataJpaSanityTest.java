package com.example.taskmanager.sanity;

import jakarta.persistence.EntityManager;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * JPA / DB sanity check: only the persistence layer is started (datasource, JPA, Flyway).
 * Uses the configured database (no embedded DB available), each test is rolled back.
 */
@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@ActiveProfiles("test")
class DataJpaSanityTest {

    @Autowired
    private EntityManager entityManager;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private Flyway flyway;

    @Test
    void entityManagerCanQueryDatabase() {
        Object result = entityManager.createNativeQuery("SELECT 1 + 1").getSingleResult();

        assertThat(((Number) result).intValue()).isEqualTo(2);
    }

    @Test
    void jdbcTemplateCanQueryDatabase() {
        Integer result = jdbcTemplate.queryForObject("SELECT 1 + 1", Integer.class);

        assertThat(result).isEqualTo(2);
    }

    @Test
    void flywayHasNoPendingMigrations() {
        assertThat(flyway.info().pending()).isEmpty();
    }
}
