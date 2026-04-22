package com.naukripoint.controller;

import com.naukripoint.model.Application;
import com.naukripoint.model.Job;
import com.naukripoint.model.User;
import com.naukripoint.repository.ApplicationRepository;
import com.naukripoint.repository.JobRepository;
import com.naukripoint.repository.UserRepository;
import com.naukripoint.service.AtsService;
import com.naukripoint.service.EmailService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.lang.NonNull;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Objects;

@RestController
@RequestMapping("/api/applications")
@CrossOrigin(origins = "*")
@Tag(name = "Applications", description = "Job application management")
@SecurityRequirement(name = "bearerAuth")
public class ApplicationController {

    private static final Logger logger = LoggerFactory.getLogger(ApplicationController.class);

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;
    private final AtsService atsService;

    public ApplicationController(ApplicationRepository applicationRepository, JobRepository jobRepository, UserRepository userRepository, EmailService emailService, AtsService atsService) {
        this.applicationRepository = applicationRepository;
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
        this.emailService = emailService;
        this.atsService = atsService;
    }

    @Operation(summary = "Apply to job", description = "Submit a job application")
    @Transactional
    @PostMapping
    public ResponseEntity<?> applyToJob(@Valid @RequestBody Map<String, Object> request) {
        try {
            Long jobId = Long.valueOf(request.get("jobId").toString());
            Long userId = Long.valueOf(request.get("userId").toString());
            
            logger.debug("Processing application - JobId: {}, UserId: {}", jobId, userId);

            if (applicationRepository.existsByJobIdAndUserId(jobId, userId)) {
                logger.warn("Duplicate application attempt - JobId: {}, UserId: {}", jobId, userId);
                return ResponseEntity.badRequest().body(Map.of("error", "Already applied to this job"));
            }

            Job job = jobRepository.findById(Objects.requireNonNull(jobId, "jobId must not be null"))
                    .orElse(null);
            User user = userRepository.findById(Objects.requireNonNull(userId, "userId must not be null"))
                    .orElse(null);

            if (job == null || user == null) {
                logger.warn("Invalid job or user - JobId: {}, UserId: {}", jobId, userId);
                return ResponseEntity.badRequest().body(Map.of("error", "Invalid job or user ID"));
            }

            if (job.getExpireDate() != null && job.getExpireDate().isBefore(java.time.LocalDate.now())) {
                logger.warn("Job expired - JobId: {}, ExpireDate: {}", jobId, job.getExpireDate());
                return ResponseEntity.badRequest().body(Map.of("error", "The deadline for applying to this job has expired."));
            }

            Application application = Application.builder()
                    .coverLetter((String) request.getOrDefault("coverLetter", ""))
                    .resumeUrl((String) request.getOrDefault("resumeUrl", ""))
                    .phone((String) request.getOrDefault("phone", ""))
                    .skills((String) request.getOrDefault("skills", ""))
                    .build();
            application.setJob(job);
            application.setUser(user);

            applicationRepository.save(application);

            job.setApplicants((job.getApplicants() == null ? 0 : job.getApplicants()) + 1);
            jobRepository.save(job);
            
            logger.info("Application submitted successfully - ApplicationId: {}, JobId: {}, UserId: {}", 
                    application.getId(), jobId, userId);

            return ResponseEntity.ok(Map.of(
                "message", "Application submitted successfully",
                "applicationId", application.getId()
            ));
        } catch (Exception e) {
            logger.error("Error submitting application", e);
            return ResponseEntity.internalServerError().body(Map.of("error", "Failed to submit application: " + e.getMessage()));
        }
    }

    @Operation(summary = "Get user applications", description = "Get all applications submitted by a user")
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Application>> getUserApplications(@PathVariable @NonNull Long userId) {
        logger.debug("Fetching applications for user: {}", userId);
        List<Application> applications = applicationRepository.findByUserId(Objects.requireNonNull(userId, "userId must not be null"));
        logger.debug("Found {} applications for user: {}", applications.size(), userId);
        return ResponseEntity.ok(applications);
    }

    @Operation(summary = "Get job applications", description = "Get all applications for a specific job")
    @GetMapping("/job/{jobId}")
    public ResponseEntity<List<Application>> getJobApplications(@PathVariable @NonNull Long jobId) {
        logger.debug("Fetching applications for job: {}", jobId);
        List<Application> applications = applicationRepository.findByJobId(Objects.requireNonNull(jobId, "jobId must not be null"));
        logger.debug("Found {} applications for job: {}", applications.size(), jobId);
        return ResponseEntity.ok(applications);
    }

    @Operation(summary = "Update application status", description = "Update the status of a job application")
    @Transactional
    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable @NonNull Long id, @RequestBody Map<String, String> body) {
        logger.debug("Updating application status - ApplicationId: {}", id);
        return applicationRepository.findById(Objects.requireNonNull(id, "id must not be null"))
                .map(app -> {
                    try {
                        String statusStr = body.get("status");
                        if (statusStr == null || statusStr.trim().isEmpty()) {
                            logger.warn("Empty status provided for application: {}", id);
                            return ResponseEntity.badRequest().body(Map.of("error", "Status is required"));
                        }
                        
                        Application.ApplicationStatus newStatus = Application.ApplicationStatus.valueOf(statusStr);
                        app.setStatus(newStatus);
                        Application savedApp = applicationRepository.save(app);
                        
                        logger.info("Application status updated - ApplicationId: {}, Status: {}", id, statusStr);

                        // Send email asynchronously using @Async
                        if (newStatus == Application.ApplicationStatus.SHORTLISTED || newStatus == Application.ApplicationStatus.REJECTED) {
                            try {
                                emailService.sendApplicationStatusEmail(
                                    Objects.requireNonNull(savedApp.getUser().getEmail(), "email must not be null"),
                                    savedApp.getUser().getName(),
                                    savedApp.getJob().getTitle(),
                                    statusStr
                                );
                                logger.debug("Status email queued for application: {}", id);
                            } catch (Exception emailEx) {
                                logger.error("Failed to send status email for application: {}", id, emailEx);
                                // Continue execution - email failure shouldn't break the update
                            }
                        }

                        return ResponseEntity.ok((Object) savedApp);
                    } catch (IllegalArgumentException e) {
                        logger.error("Invalid status value for application: {}", id, e);
                        return ResponseEntity.badRequest().body(Map.of("error", "Invalid status value"));
                    }
                })
                .orElseGet(() -> {
                    logger.warn("Application not found: {}", id);
                    return ResponseEntity.notFound().build();
                });
    }
    
    @Operation(summary = "Get ATS score", description = "Calculate and retrieve ATS (Applicant Tracking System) score for an application")
    @GetMapping("/{id}/ats")
    public ResponseEntity<?> getAtsScore(@PathVariable @NonNull Long id) {
        logger.debug("Calculating ATS score for application: {}", id);
        return applicationRepository.findById(Objects.requireNonNull(id, "id must not be null"))
                .map(app -> {
                    try {
                        Map<String, Object> atsScore = atsService.evaluateAtsScore(app);
                        logger.debug("ATS score calculated for application: {}", id);
                        return ResponseEntity.ok(atsScore);
                    } catch (Exception e) {
                        logger.error("Error calculating ATS score for application: {}", id, e);
                        return ResponseEntity.internalServerError().body(Map.of("error", "Failed to calculate ATS score"));
                    }
                })
                .orElseGet(() -> {
                    logger.warn("Application not found: {}", id);
                    return ResponseEntity.notFound().build();
                });
    }
}
