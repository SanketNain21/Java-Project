package com.naukripoint.service;

import com.naukripoint.model.Application;
import com.naukripoint.model.Job;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AtsService {

    private static final String UPLOAD_DIR = "uploads";
    private static final Set<String> STOP_WORDS = new HashSet<>(Arrays.asList(
            "the", "and", "for", "with", "are", "was", "from", "that", "this",
            "they", "have", "has", "had", "what", "where", "when", "why", "who", "how"
    ));

    public Map<String, Object> evaluateAtsScore(Application application) {
        Job job = application.getJob();
        String resumeUrl = application.getResumeUrl();

        if (resumeUrl == null || !resumeUrl.toLowerCase().endsWith(".pdf")) {
            return Map.of("score", 0, "suggestions", List.of("Only PDF resumes can be evaluated for ATS score at this time."));
        }

        // Extract filename from URL (e.g., "/api/files/123.pdf" -> "123.pdf")
        String filename = resumeUrl.substring(resumeUrl.lastIndexOf('/') + 1);
        Path filePath = Paths.get(UPLOAD_DIR, filename);

        if (!filePath.toFile().exists()) {
             return Map.of("score", 0, "suggestions", List.of("Resume file could not be found to evaluate."));
        }

        String resumeText = "";
        try (PDDocument document = PDDocument.load(filePath.toFile())) {
            PDFTextStripper stripper = new PDFTextStripper();
            resumeText = stripper.getText(document);
        } catch (IOException e) {
            e.printStackTrace();
            return Map.of("score", 0, "suggestions", List.of("Error occurred while parsing the resume PDF."));
        }

        return calculateScore(resumeText, job);
    }

    private Map<String, Object> calculateScore(String resumeText, Job job) {
        String title = job.getTitle() != null ? job.getTitle() : "";
        String desc = job.getDescription() != null ? job.getDescription() : "";
        String reqs = job.getRequirements() != null ? job.getRequirements() : "";
        String skills = job.getSkills() != null ? job.getSkills() : "";
        String jobText = (title + " " + desc + " " + reqs + " " + skills).toLowerCase();
        
        // Tokenize Job text into meaningful keywords > 3 chars
        List<String> jobKeywords = Arrays.stream(jobText.split("\\W+"))
                .filter(word -> word.length() > 3 && !STOP_WORDS.contains(word))
                .distinct()
                .collect(Collectors.toList());

        // Tokenize Resume text
        Set<String> resumeKeywords = Arrays.stream(resumeText.toLowerCase().split("\\W+"))
                .collect(Collectors.toSet());

        // Compare
        int matchCount = 0;
        List<String> missingKeywords = new ArrayList<>();

        for (String keyword : jobKeywords) {
            if (resumeKeywords.contains(keyword)) {
                matchCount++;
            } else {
                missingKeywords.add(keyword); // Missing in resume
            }
        }

        int score = jobKeywords.isEmpty() ? 0 : (matchCount * 100) / jobKeywords.size();

        // Limit suggestions to top 15 to avoid overwhelming the user
        List<String> suggestions = missingKeywords.stream().limit(15).collect(Collectors.toList());

        Map<String, Object> result = new HashMap<>();
        result.put("score", score);
        if (score == 100) {
            result.put("suggestions", List.of("Great job! Your resume closely matches the job description."));
        } else if (suggestions.isEmpty()) {
            result.put("suggestions", List.of("Consider adding more detail to match the job responsibilities."));
        } else {
            result.put("suggestions", suggestions);
        }

        return result;
    }
}
