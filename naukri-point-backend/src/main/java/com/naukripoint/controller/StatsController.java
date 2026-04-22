package com.naukripoint.controller;

import com.naukripoint.model.GlobalStats;
import com.naukripoint.service.GlobalStatsService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/stats")
@CrossOrigin(origins = "*")
public class StatsController {

    private final GlobalStatsService globalStatsService;

    public StatsController(GlobalStatsService globalStatsService) {
        this.globalStatsService = globalStatsService;
    }

    @GetMapping("/overview")
    public ResponseEntity<GlobalStats> getGlobalStats() {
        return ResponseEntity.ok(globalStatsService.getStats());
    }
}
