package com.naukripoint.repository;

import com.naukripoint.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    Boolean existsByEmail(String email);
    
    @Modifying
    @Query(value = "DELETE FROM user_saved_jobs WHERE job_id = :jobId", nativeQuery = true)
    void removeJobFromAllSavedJobs(@Param("jobId") Long jobId);
}
