package com.naukripoint;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
@EnableAsync
public class NaukriPointApplication {
    public static void main(String[] args) {
        SpringApplication.run(NaukriPointApplication.class, args);
    }
}
