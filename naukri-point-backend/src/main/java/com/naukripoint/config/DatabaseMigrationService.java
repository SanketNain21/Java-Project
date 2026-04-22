package com.naukripoint.config;

import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * Runs idempotent ALTER TABLE migrations on startup.
 * Fixes schema issues that ddl-auto=update cannot handle 
 * (e.g. dropping NOT NULL constraints, changing FK rules).
 */
@Component
public class DatabaseMigrationService {

    private static final Logger logger = LoggerFactory.getLogger(DatabaseMigrationService.class);
    private final JdbcTemplate jdbcTemplate;

    public DatabaseMigrationService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @PostConstruct
    public void runMigrations() {
        fixJobsTableCompanyId();
        addMissingJobColumns();
        addMissingApplicationColumns();
    }

    /**
     * Fix company_id: drop NOT NULL constraint and change FK to SET NULL.
     * This allows employers to post jobs without a registered Company entity.
     */
    private void fixJobsTableCompanyId() {
        try {
            // Check if company_id column still has NOT NULL constraint
            Integer isNullable = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM information_schema.COLUMNS " +
                "WHERE TABLE_SCHEMA = DATABASE() " +
                "AND TABLE_NAME = 'jobs' " +
                "AND COLUMN_NAME = 'company_id' " +
                "AND IS_NULLABLE = 'NO'",
                Integer.class
            );

            if (isNullable != null && isNullable > 0) {
                logger.info("Migrating jobs.company_id to allow NULL values...");

                // Step 1: Drop the old FK constraint if it exists
                try {
                    jdbcTemplate.execute(
                        "ALTER TABLE jobs DROP FOREIGN KEY jobs_ibfk_1"
                    );
                } catch (Exception ignored) {
                    // FK may have a different name, try common variants
                }
                
                // Try to find and drop the actual FK constraint name
                try {
                    String fkName = jdbcTemplate.queryForObject(
                        "SELECT CONSTRAINT_NAME FROM information_schema.KEY_COLUMN_USAGE " +
                        "WHERE TABLE_SCHEMA = DATABASE() " +
                        "AND TABLE_NAME = 'jobs' " +
                        "AND COLUMN_NAME = 'company_id' " +
                        "AND REFERENCED_TABLE_NAME = 'companies' " +
                        "LIMIT 1",
                        String.class
                    );
                    if (fkName != null) {
                        jdbcTemplate.execute("ALTER TABLE jobs DROP FOREIGN KEY `" + fkName + "`");
                        logger.info("Dropped FK constraint: {}", fkName);
                    }
                } catch (Exception ignored) {
                    logger.debug("No FK constraint found for jobs.company_id or already dropped");
                }

                // Step 2: Modify column to allow NULL
                try {
                    jdbcTemplate.execute(
                        "ALTER TABLE jobs MODIFY COLUMN company_id BIGINT NULL"
                    );
                    logger.info("Successfully made jobs.company_id nullable");
                } catch (Exception e) {
                    logger.warn("Could not modify company_id column: {}", e.getMessage());
                }

                // Step 3: Re-add FK with SET NULL behaviour
                try {
                    jdbcTemplate.execute(
                        "ALTER TABLE jobs ADD CONSTRAINT fk_jobs_company " +
                        "FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE SET NULL"
                    );
                    logger.info("Re-added FK for jobs.company_id with SET NULL");
                } catch (Exception e) {
                    logger.debug("Could not re-add FK (may already exist): {}", e.getMessage());
                }
            } else {
                logger.debug("jobs.company_id is already nullable - no migration needed");
            }
        } catch (Exception e) {
            logger.error("Error during company_id migration: {}", e.getMessage());
        }
    }

    /**
     * Safely add missing columns to jobs table (company_name, applicants).
     */
    private void addMissingJobColumns() {
        addColumnIfMissing("jobs", "company_name", "VARCHAR(200) NULL AFTER company_id");
        addColumnIfMissing("jobs", "applicants", "INT DEFAULT 0 AFTER views");
    }

    /**
     * Safely add missing columns to applications table (phone, skills).
     */
    private void addMissingApplicationColumns() {
        addColumnIfMissing("applications", "phone", "VARCHAR(30) NULL");
        addColumnIfMissing("applications", "skills", "TEXT NULL");
    }

    private void addColumnIfMissing(String table, String column, String definition) {
        try {
            Integer exists = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM information_schema.COLUMNS " +
                "WHERE TABLE_SCHEMA = DATABASE() " +
                "AND TABLE_NAME = ? AND COLUMN_NAME = ?",
                Integer.class, table, column
            );
            if (exists == null || exists == 0) {
                jdbcTemplate.execute(
                    "ALTER TABLE `" + table + "` ADD COLUMN `" + column + "` " + definition
                );
                logger.info("Added missing column {}.{}", table, column);
            }
        } catch (Exception e) {
            logger.warn("Could not add column {}.{}: {}", table, column, e.getMessage());
        }
    }
}
