package com.naukripoint.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/files")
@CrossOrigin(origins = "*")
public class FileController {

    private static final Logger logger = LoggerFactory.getLogger(FileController.class);
    private static final String UPLOAD_DIR = "uploads";
    private static final Pattern SAFE_FILENAME_PATTERN = Pattern.compile("^[a-zA-Z0-9_\\-\\.]+$");
    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

    @PostMapping("/upload")
    public ResponseEntity<?> uploadFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "userId", required = false) String userId) {

        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "No file provided"));
        }

        // Validate file type
        String originalFilename = file.getOriginalFilename();
        if (originalFilename == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid filename"));
        }
        
        String lowerFilename = originalFilename.toLowerCase();
        if (!(lowerFilename.endsWith(".pdf") || lowerFilename.endsWith(".doc") || lowerFilename.endsWith(".docx"))) {
            return ResponseEntity.badRequest().body(Map.of("error", "Only PDF, DOC, or DOCX files allowed"));
        }

        // Validate size
        if (file.getSize() > MAX_FILE_SIZE) {
            return ResponseEntity.badRequest().body(Map.of("error", "File exceeds 5MB limit"));
        }

        try {
            // Create uploads directory
            Path uploadPath = Paths.get(UPLOAD_DIR).toAbsolutePath().normalize();
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            // Generate unique filename (prevent path traversal)
            String extension = originalFilename.substring(originalFilename.lastIndexOf("."));
            String storedFilename = (userId != null ? sanitizeUserId(userId) + "_" : "") + UUID.randomUUID() + extension;
            
            // Validate stored filename doesn't contain path separators
            if (!SAFE_FILENAME_PATTERN.matcher(storedFilename).matches()) {
                logger.error("Generated filename contains invalid characters: {}", storedFilename);
                return ResponseEntity.badRequest().body(Map.of("error", "Invalid filename generated"));
            }
            
            Path filePath = uploadPath.resolve(storedFilename).normalize();
            
            // Ensure the resolved path is still within the upload directory (prevent path traversal)
            if (!filePath.startsWith(uploadPath)) {
                logger.error("Path traversal attempt detected: {}", filePath);
                return ResponseEntity.badRequest().body(Map.of("error", "Invalid file path"));
            }

            // Save file
            Files.copy(file.getInputStream(), filePath, java.nio.file.StandardCopyOption.REPLACE_EXISTING);
            
            logger.info("File uploaded successfully: {}", storedFilename);

            return ResponseEntity.ok(Map.of(
                    "message", "File uploaded successfully",
                    "filename", storedFilename,
                    "originalName", originalFilename,
                    "size", file.getSize(),
                    "url", "/api/files/" + storedFilename
            ));
        } catch (IOException e) {
            logger.error("File upload failed", e);
            return ResponseEntity.internalServerError().body(Map.of("error", "Upload failed: " + e.getMessage()));
        }
    }

    @GetMapping("/{filename}")
    public ResponseEntity<?> getFile(@PathVariable String filename) {
        try {
            // Validate filename to prevent path traversal
            if (!SAFE_FILENAME_PATTERN.matcher(filename).matches()) {
                logger.warn("Invalid filename requested: {}", filename);
                return ResponseEntity.badRequest().body(Map.of("error", "Invalid filename"));
            }
            
            Path uploadPath = Paths.get(UPLOAD_DIR).toAbsolutePath().normalize();
            Path filePath = uploadPath.resolve(filename).normalize();
            
            // Ensure the resolved path is still within the upload directory
            if (!filePath.startsWith(uploadPath)) {
                logger.warn("Path traversal attempt detected in file download: {}", filename);
                return ResponseEntity.badRequest().body(Map.of("error", "Invalid file path"));
            }
            
            if (!Files.exists(filePath)) {
                return ResponseEntity.notFound().build();
            }

            byte[] fileContent = Files.readAllBytes(filePath);
            String contentType = Files.probeContentType(filePath);

            return ResponseEntity.ok()
                    .header("Content-Type", contentType != null ? contentType : "application/octet-stream")
                    .header("Content-Disposition", "inline; filename=\"" + filename + "\"")
                    .body(fileContent);
        } catch (IOException e) {
            logger.error("Failed to retrieve file: {}", filename, e);
            return ResponseEntity.internalServerError().body(Map.of("error", "Failed to retrieve file"));
        }
    }
    
    private String sanitizeUserId(String userId) {
        // Remove any non-alphanumeric characters from userId
        return userId.replaceAll("[^a-zA-Z0-9]", "");
    }
}
