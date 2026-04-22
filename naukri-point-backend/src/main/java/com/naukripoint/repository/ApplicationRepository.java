package com.naukripoint.repository;

import com.naukripoint.model.Application;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ApplicationRepository extends JpaRepository<Application, Long> {
    List<Application> findByUserId(Long userId);
    List<Application> findByJobId(Long jobId);
    Optional<Application> findByJobIdAndUserId(Long jobId, Long userId);
    Boolean existsByJobIdAndUserId(Long jobId, Long userId);
}
