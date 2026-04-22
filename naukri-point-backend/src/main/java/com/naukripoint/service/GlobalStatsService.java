package com.naukripoint.service;

import com.naukripoint.model.GlobalStats;
import com.naukripoint.repository.GlobalStatsRepository;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.util.Random;

@Service
public class GlobalStatsService {

    private static final Logger logger = LoggerFactory.getLogger(GlobalStatsService.class);
    private final GlobalStatsRepository globalStatsRepository;
    private final Random random = new Random();
    private final WebScraperService webScraperService;
    
    private GlobalStats cachedStats;
    private long lastUpdateTime = 0;
    private static final long CACHE_DURATION_MS = 30000; // 30 seconds cache

    public GlobalStatsService(GlobalStatsRepository globalStatsRepository, WebScraperService webScraperService) {
        this.globalStatsRepository = globalStatsRepository;
        this.webScraperService = webScraperService;
    }

    @PostConstruct
    public void init() {
        // Seed database if empty
        if (globalStatsRepository.count() == 0) {
            GlobalStats stats = new GlobalStats(12500L, 3200L, 85000L, 25000L);
            globalStatsRepository.save(stats);
            logger.info("Initialized global stats with default values");
        }
    }

    public GlobalStats getStats() {
        long currentTime = System.currentTimeMillis();
        
        // Return cached stats if still valid
        if (cachedStats != null && (currentTime - lastUpdateTime) < CACHE_DURATION_MS) {
            return cachedStats;
        }
        
        // Fetch from database and update cache
        cachedStats = globalStatsRepository.findById(1L)
                .orElseGet(() -> new GlobalStats(12500L, 3200L, 85000L, 25000L));
        lastUpdateTime = currentTime;
        return cachedStats;
    }

    // Changed from 5 seconds to 1 hour (3600000ms) to reduce load
    @Scheduled(fixedRate = 3600000)
    public void updateFromScraping() {
        try {
            GlobalStats stats = globalStatsRepository.findById(1L)
                    .orElseGet(() -> new GlobalStats(12500L, 3200L, 85000L, 25000L));
            
            Long activeJobs = webScraperService.scrapeTotalActiveJobs();
            if (activeJobs > stats.getActiveJobs()) {
                 stats.setActiveJobs(activeJobs);
                 logger.info("Updated active jobs count to {} from web scraping", activeJobs);
            } else {
                 stats.setActiveJobs(stats.getActiveJobs() + random.nextInt(10));
            }
            
            // Randomly update other stats
            stats.setCompanies(stats.getCompanies() + random.nextInt(5));
            stats.setJobSeekers(stats.getJobSeekers() + random.nextInt(50));
            stats.setPlacements(stats.getPlacements() + random.nextInt(10));

            globalStatsRepository.save(stats);
            
            // Invalidate cache
            cachedStats = stats;
            lastUpdateTime = System.currentTimeMillis();
            
            logger.info("Global stats updated successfully");
        } catch (Exception e) {
            logger.error("Failed to update global stats", e);
        }
    }
}
