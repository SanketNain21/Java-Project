package com.naukripoint.controller;

import com.naukripoint.model.User;
import com.naukripoint.repository.UserRepository;
import com.naukripoint.repository.JobRepository;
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
import org.springframework.web.multipart.MultipartFile;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Objects;
import java.util.UUID;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
@Tag(name = "Users", description = "User profile and saved jobs management")
@SecurityRequirement(name = "bearerAuth")
public class UserController {

    private static final Logger logger = LoggerFactory.getLogger(UserController.class);
    private final UserRepository userRepository;
    private final JobRepository jobRepository;

    public UserController(UserRepository userRepository, JobRepository jobRepository) {
        this.userRepository = userRepository;
        this.jobRepository = jobRepository;
    }

    @Operation(summary = "Get user profile", description = "Retrieve user profile by ID")
    @GetMapping("/{id}")
    public ResponseEntity<?> getProfile(@PathVariable @NonNull Long id) {
        logger.debug("Fetching profile for user ID: {}", id);
        return userRepository.findById(id)
                .map(user -> ResponseEntity.ok((Object) user))
                .orElseGet(() -> {
                    logger.warn("User not found with ID: {}", id);
                    return ResponseEntity.notFound().build();
                });
    }

    @Operation(summary = "Update user profile", description = "Update user profile information")
    @PutMapping("/{id}")
    public ResponseEntity<?> updateProfile(@PathVariable @NonNull Long id, @Valid @RequestBody User userDetails) {
        logger.debug("Updating profile for user ID: {}", id);
        return userRepository.findById(id)
                .map(user -> {
                    user.setName(userDetails.getName());
                    user.setPhone(userDetails.getPhone());
                    user.setLocation(userDetails.getLocation());
                    user.setSkills(userDetails.getSkills());
                    user.setAbout(userDetails.getAbout());
                    user.setProfileImage(userDetails.getProfileImage());
                    user.setCertifications(userDetails.getCertifications());
                    user.setPortfolioLinks(userDetails.getPortfolioLinks());
                    User savedUser = userRepository.save(user);
                    logger.info("Profile updated for user ID: {}", id);
                    return ResponseEntity.ok((Object) savedUser);
                })
                .orElseGet(() -> {
                    logger.warn("User not found with ID: {}", id);
                    return ResponseEntity.notFound().build();
                });
    }

    @Operation(summary = "Upload resume", description = "Upload user resume file")
    @PostMapping("/{id}/resume")
    public ResponseEntity<?> uploadResume(@PathVariable @NonNull Long id, @RequestParam("file") MultipartFile file) {
        logger.debug("Uploading resume for user ID: {}", id);
        return userRepository.findById(id).map(user -> {
            try {
                if (file.isEmpty()) {
                    logger.warn("Empty file uploaded for user ID: {}", id);
                    return ResponseEntity.badRequest().body(Map.of("error", "File is empty"));
                }
                
                String uploadDir = "uploads/";
                Path uploadPath = Paths.get(uploadDir);
                if (!Files.exists(uploadPath)) {
                    Files.createDirectories(uploadPath);
                }
                
                String originalName = file.getOriginalFilename();
                if (originalName == null || originalName.trim().isEmpty()) {
                    originalName = "resume.pdf";
                }
                
                // Sanitize filename
                String fileName = UUID.randomUUID().toString() + "_" + originalName.replaceAll("[^a-zA-Z0-9.\\-]", "_");
                Path filePath = uploadPath.resolve(fileName);
                Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);
                
                String fileUrl = "/uploads/" + fileName;
                user.setResumeUrl(fileUrl);
                userRepository.save(user);
                
                logger.info("Resume uploaded successfully for user ID: {}", id);
                return ResponseEntity.ok((Object) Map.of("message", "Resume uploaded", "url", fileUrl));
            } catch (Exception e) {
                logger.error("Failed to upload resume for user ID: {}", id, e);
                return ResponseEntity.internalServerError().body(Map.of("error", "Could not upload file: " + e.getMessage()));
            }
        }).orElseGet(() -> {
            logger.warn("User not found with ID: {}", id);
            return ResponseEntity.notFound().build();
        });
    }

    @Operation(summary = "Save job", description = "Add job to user's saved jobs list")
    @Transactional
    @PostMapping("/{userId}/saved-jobs/{jobId}")
    public ResponseEntity<?> saveJob(@PathVariable @NonNull Long userId, @PathVariable @NonNull Long jobId) {
        logger.debug("Saving job {} for user {}", jobId, userId);
        return userRepository.findById(userId).map(user -> 
            jobRepository.findById(jobId).map(job -> {
                if (user.getSavedJobs().contains(job)) {
                    logger.debug("Job {} already saved by user {}", jobId, userId);
                    return ResponseEntity.ok((Object) Map.of("message", "Job already saved"));
                }
                user.getSavedJobs().add(job);
                userRepository.save(user);
                logger.info("Job {} saved by user {}", jobId, userId);
                return ResponseEntity.ok((Object) Map.of("message", "Job saved"));
            }).orElseGet(() -> {
                logger.warn("Job not found with ID: {}", jobId);
                return ResponseEntity.notFound().build();
            })
        ).orElseGet(() -> {
            logger.warn("User not found with ID: {}", userId);
            return ResponseEntity.notFound().build();
        });
    }

    @Operation(summary = "Unsave job", description = "Remove job from user's saved jobs list")
    @Transactional
    @DeleteMapping("/{userId}/saved-jobs/{jobId}")
    public ResponseEntity<?> unsaveJob(@PathVariable @NonNull Long userId, @PathVariable @NonNull Long jobId) {
        logger.debug("Unsaving job {} for user {}", jobId, userId);
        return userRepository.findById(userId).map(user -> 
            jobRepository.findById(jobId).map(job -> {
                boolean removed = user.getSavedJobs().remove(job);
                if (removed) {
                    userRepository.save(user);
                    logger.info("Job {} unsaved by user {}", jobId, userId);
                    return ResponseEntity.ok((Object) Map.of("message", "Job unsaved"));
                } else {
                    logger.debug("Job {} was not in saved list for user {}", jobId, userId);
                    return ResponseEntity.ok((Object) Map.of("message", "Job was not saved"));
                }
            }).orElseGet(() -> {
                logger.warn("Job not found with ID: {}", jobId);
                return ResponseEntity.notFound().build();
            })
        ).orElseGet(() -> {
            logger.warn("User not found with ID: {}", userId);
            return ResponseEntity.notFound().build();
        });
    }

    @Operation(summary = "Get saved jobs", description = "Retrieve all jobs saved by the user")
    @GetMapping("/{userId}/saved-jobs")
    public ResponseEntity<?> getSavedJobs(@PathVariable @NonNull Long userId) {
        logger.debug("Fetching saved jobs for user {}", userId);
        return userRepository.findById(Objects.requireNonNull(userId, "userId must not be null"))
                .map(user -> {
                    logger.debug("Found {} saved jobs for user {}", user.getSavedJobs().size(), userId);
                    return ResponseEntity.ok((Object) user.getSavedJobs());
                })
                .orElseGet(() -> {
                    logger.warn("User not found with ID: {}", userId);
                    return ResponseEntity.notFound().build();
                });
    }
}
