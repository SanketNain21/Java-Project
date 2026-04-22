package com.naukripoint.repository;

import com.naukripoint.model.GlobalStats;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface GlobalStatsRepository extends JpaRepository<GlobalStats, Long> {
}
