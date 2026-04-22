package com.naukripoint.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.lang.NonNull;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

import java.util.Objects;

@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);
    private final JavaMailSender mailSender;
    
    @Value("${spring.mail.username:noreply@naukripoint.com}")
    private String fromEmail;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    @Async
    public void sendApplicationStatusEmail(@NonNull String toEmail, String applicantName, String jobTitle, String status) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(Objects.requireNonNull(fromEmail, "fromEmail must not be null"));
            helper.setTo(Objects.requireNonNull(toEmail, "toEmail must not be null"));
            
            String subject = "";
            String content = "";

            if ("SHORTLISTED".equalsIgnoreCase(status)) {
                subject = "Congratulations! You've been shortlisted for " + jobTitle;
                content = "<h3>Hello " + applicantName + ",</h3>"
                        + "<p>Great news! Your application for the position of <strong>" + jobTitle + "</strong> has been shortlisted.</p>"
                        + "<p>The employer will contact you soon with further details.</p>"
                        + "<br><p>Best Regards,</p><p>NaukriPoint Team</p>";
            } else if ("REJECTED".equalsIgnoreCase(status)) {
                subject = "Update on your application for " + jobTitle;
                content = "<h3>Hello " + applicantName + ",</h3>"
                        + "<p>Thank you for taking the time to apply for the <strong>" + jobTitle + "</strong> position.</p>"
                        + "<p>We regret to inform you that the employer has decided to move forward with other candidates at this time.</p>"
                        + "<p>We wish you the best in your job search.</p>"
                        + "<br><p>Best Regards,</p><p>NaukriPoint Team</p>";
            }

            if (!subject.isEmpty() && !content.isEmpty()) {
                helper.setSubject(subject);
                helper.setText(content, true);
                mailSender.send(message);
                logger.info("Status email sent successfully to {}", toEmail);
            }

        } catch (MessagingException e) {
            logger.error("Failed to send email to {}: {}", toEmail, e.getMessage(), e);
        } catch (Exception e) {
            logger.error("Unexpected error while sending email to {}: {}", toEmail, e.getMessage(), e);
        }
    }
}
