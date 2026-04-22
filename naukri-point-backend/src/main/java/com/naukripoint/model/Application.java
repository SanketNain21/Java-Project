package com.naukripoint.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.time.LocalDateTime;

@Entity
@Table(name = "applications", indexes = {
    @Index(name = "idx_application_job_id", columnList = "job_id"),
    @Index(name = "idx_application_user_id", columnList = "user_id"),
    @Index(name = "idx_application_status", columnList = "status"),
    @Index(name = "idx_application_applied_at", columnList = "appliedAt")
})
public class Application {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull(message = "Job is required")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "job_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Job job;

    @NotNull(message = "User is required")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "password"})
    private User user;

    private String resumeUrl;

    @Size(max = 2000, message = "Cover letter must not exceed 2000 characters")
    @Column(columnDefinition = "TEXT")
    private String coverLetter;

    @Pattern(regexp = "^(\\+?[0-9]{10,15})?$", message = "Invalid phone number format")
    private String phone;

    @Column(columnDefinition = "TEXT")
    private String skills;

    @Enumerated(EnumType.STRING)
    private ApplicationStatus status = ApplicationStatus.APPLIED;

    @Column(updatable = false)
    private LocalDateTime appliedAt = LocalDateTime.now();
    private LocalDateTime updatedAt = LocalDateTime.now();

    public enum ApplicationStatus { APPLIED, UNDER_REVIEW, SHORTLISTED, INTERVIEW, REJECTED, ACCEPTED }

    public Application() {}

    @PreUpdate
    public void preUpdate() { this.updatedAt = LocalDateTime.now(); }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Job getJob() { return job; }
    public void setJob(Job job) { this.job = job; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public String getResumeUrl() { return resumeUrl; }
    public void setResumeUrl(String resumeUrl) { this.resumeUrl = resumeUrl; }
    public String getCoverLetter() { return coverLetter; }
    public void setCoverLetter(String coverLetter) { this.coverLetter = coverLetter; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getSkills() { return skills; }
    public void setSkills(String skills) { this.skills = skills; }
    public ApplicationStatus getStatus() { return status; }
    public void setStatus(ApplicationStatus status) { this.status = status; }
    public LocalDateTime getAppliedAt() { return appliedAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }

    public static ApplicationBuilder builder() { return new ApplicationBuilder(); }

    public static class ApplicationBuilder {
        private final Application a = new Application();
        public ApplicationBuilder coverLetter(String v) { a.coverLetter = v; return this; }
        public ApplicationBuilder phone(String v) { a.phone = v; return this; }
        public ApplicationBuilder skills(String v) { a.skills = v; return this; }
        public ApplicationBuilder resumeUrl(String v) { a.resumeUrl = v; return this; }
        public Application build() { return a; }
    }
}
