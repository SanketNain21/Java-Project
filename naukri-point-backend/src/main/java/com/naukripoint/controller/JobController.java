package com.naukripoint.controller;

import com.naukripoint.model.Job;
import com.naukripoint.repository.JobRepository;
import com.naukripoint.repository.ApplicationRepository;
import com.naukripoint.repository.UserRepository;
import com.naukripoint.model.Application;
import com.naukripoint.model.User;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.lang.NonNull;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Objects;

@RestController
@RequestMapping("/api/jobs")
@CrossOrigin(origins = "*")
@Tag(name = "Jobs", description = "Job listing and management endpoints")
public class JobController {

    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final UserRepository userRepository;

    public JobController(JobRepository jobRepository, ApplicationRepository applicationRepository, UserRepository userRepository) {
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.userRepository = userRepository;
    }

    @Operation(summary = "Get all jobs with pagination and filters", description = "Retrieve paginated list of active jobs with optional filters")
    @GetMapping
    public ResponseEntity<?> getAllJobs(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String category,
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "20") int size,
            @RequestParam(required = false, defaultValue = "createdAt") String sortBy,
            @RequestParam(required = false, defaultValue = "DESC") String sortDir,
            @RequestParam(required = false, defaultValue = "false") boolean featured) {
        
        try {
            Sort sort = sortDir.equalsIgnoreCase("ASC") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
            Pageable pageable = PageRequest.of(page, size, sort);
            
            // Handle featured jobs request
            if (featured) {
                List<Job> featuredJobs = jobRepository.findFeaturedJobs(PageRequest.of(0, size, sort));
                return ResponseEntity.ok(Map.of(
                    "content", featuredJobs,
                    "totalElements", featuredJobs.size(),
                    "totalPages", 1,
                    "currentPage", 0
                ));
            }
            
            Page<Job> jobPage;
            if (keyword != null || location != null || category != null) {
                jobPage = jobRepository.searchJobsPaged(keyword, location, category, pageable);
            } else {
                jobPage = jobRepository.findByStatusPaged(Job.JobStatus.ACTIVE, pageable);
            }
            
            return ResponseEntity.ok(Map.of(
                "content", jobPage.getContent(),
                "totalElements", jobPage.getTotalElements(),
                "totalPages", jobPage.getTotalPages(),
                "currentPage", jobPage.getNumber()
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid pagination parameters: " + e.getMessage()));
        }
    }

    @Operation(summary = "Get job by ID", description = "Retrieve detailed information about a specific job")
    @GetMapping("/{id}")
    public ResponseEntity<?> getJobById(@PathVariable @NonNull Long id) {
        return jobRepository.findById(Objects.requireNonNull(id, "id must not be null"))
                .map(job -> {
                    job.setViews(job.getViews() + 1);
                    jobRepository.save(job);
                    return ResponseEntity.ok((Object) job);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @Operation(summary = "Create new job", description = "Create a new job posting (requires authentication)", security = @SecurityRequirement(name = "bearerAuth"))
    @Transactional
    @PostMapping
    public ResponseEntity<?> createJob(@Valid @RequestBody Job job) {
        try {
            if (isInvalidDateRange(job.getApplyDate(), job.getExpireDate())) {
                return ResponseEntity.badRequest().body(Map.of("error", "Expiry date must be on or after start date"));
            }

            // Ensure company is explicitly null (not a transient reference)
            // Jobs can be posted without a linked Company entity — companyName string field is used instead
            job.setCompany(null);

            // If postedBy is provided as a partial object (just id), resolve the full User from DB
            if (job.getPostedBy() != null && job.getPostedBy().getId() != null) {
                User poster = userRepository.findById(job.getPostedBy().getId()).orElse(null);
                if (poster == null) {
                    return ResponseEntity.badRequest().body(Map.of("error", "Invalid user ID for postedBy"));
                }
                job.setPostedBy(poster);
                // Auto-fill companyName from user's employer info if not provided
                if (job.getCompanyName() == null && poster.getName() != null) {
                    // Keep companyName from request if set
                }
            }

            Job savedJob = jobRepository.save(Objects.requireNonNull(job, "job must not be null"));
            return ResponseEntity.ok(savedJob);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", "Failed to create job: " + e.getMessage()));
        }
    }

    @Transactional
    @PutMapping("/{id}")
    public ResponseEntity<?> updateJob(@PathVariable @NonNull Long id, @Valid @RequestBody Job jobDetails) {
        return jobRepository.findById(Objects.requireNonNull(id, "id must not be null"))
                .map(job -> {
                    LocalDate newApplyDate = jobDetails.getApplyDate() != null ? jobDetails.getApplyDate() : job.getApplyDate();
                    LocalDate newExpireDate = jobDetails.getExpireDate() != null ? jobDetails.getExpireDate() : job.getExpireDate();
                    if (isInvalidDateRange(newApplyDate, newExpireDate)) {
                        return ResponseEntity.badRequest().body((Object) Map.of("error", "Expiry date must be on or after start date"));
                    }

                    job.setTitle(jobDetails.getTitle());
                    job.setDescription(jobDetails.getDescription());
                    job.setRequirements(jobDetails.getRequirements());
                    job.setLocation(jobDetails.getLocation());
                    job.setSalaryRange(jobDetails.getSalaryRange());
                    job.setJobType(jobDetails.getJobType());
                    job.setExperience(jobDetails.getExperience());
                    job.setCategory(jobDetails.getCategory());
                    job.setSkills(jobDetails.getSkills());
                    job.setBenefits(jobDetails.getBenefits());
                    if (jobDetails.getStatus() != null) job.setStatus(jobDetails.getStatus());
                    if (jobDetails.getFeatured() != null) job.setFeatured(jobDetails.getFeatured());
                    if (jobDetails.getUrgent() != null) job.setUrgent(jobDetails.getUrgent());
                    if (jobDetails.getApplyDate() != null) job.setApplyDate(jobDetails.getApplyDate());
                    if (jobDetails.getExpireDate() != null) job.setExpireDate(jobDetails.getExpireDate());
                    return ResponseEntity.ok((Object) jobRepository.save(job));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    private boolean isInvalidDateRange(LocalDate applyDate, LocalDate expireDate) {
        return applyDate != null && expireDate != null && expireDate.isBefore(applyDate);
    }

    @Transactional
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteJob(@PathVariable @NonNull Long id) {
        return jobRepository.findById(Objects.requireNonNull(id, "id must not be null"))
                .map(job -> {
                    // Remove job from all users' savedJobs in one query (fixes N+1 problem)
                    userRepository.removeJobFromAllSavedJobs(id);

                    // Delete applications for this job
                    List<Application> apps = applicationRepository.findByJobId(id);
                    applicationRepository.deleteAll(Objects.requireNonNull(apps, "applications list must not be null"));

                    // Finally delete the job
                    jobRepository.delete(Objects.requireNonNull(job, "job must not be null"));
                    return ResponseEntity.ok((Object) Map.of("message", "Job deleted successfully"));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/search")
    public ResponseEntity<List<Job>> searchJobs(@RequestParam String keyword) {
        return ResponseEntity.ok(jobRepository.searchByKeyword(keyword));
    }
}
