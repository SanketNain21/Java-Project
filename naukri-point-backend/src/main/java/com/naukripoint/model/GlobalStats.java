package com.naukripoint.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "global_stats")
public class GlobalStats {

    @Id
    private Long id = 1L; // Single row entity

    private Long activeJobs;
    private Long companies;
    private Long jobSeekers;
    private Long placements;

    public GlobalStats() {
    }

    public GlobalStats(Long activeJobs, Long companies, Long jobSeekers, Long placements) {
        this.activeJobs = activeJobs;
        this.companies = companies;
        this.jobSeekers = jobSeekers;
        this.placements = placements;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getActiveJobs() {
        return activeJobs;
    }

    public void setActiveJobs(Long activeJobs) {
        this.activeJobs = activeJobs;
    }

    public Long getCompanies() {
        return companies;
    }

    public void setCompanies(Long companies) {
        this.companies = companies;
    }

    public Long getJobSeekers() {
        return jobSeekers;
    }

    public void setJobSeekers(Long jobSeekers) {
        this.jobSeekers = jobSeekers;
    }

    public Long getPlacements() {
        return placements;
    }

    public void setPlacements(Long placements) {
        this.placements = placements;
    }
}
