package com.example.taskmanager.configuration.cors;

import jakarta.validation.constraints.NotNull;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;
import java.util.List;

/**
 * Custom app-related CORS config record.
 * @param allowedOrigins
 * @param allowedMethods
 */
@Validated
@ConfigurationProperties(prefix = "app.cors")
public record CorsProperties(
        @NotNull List<String> allowedOrigins,
        @NotNull List<String> allowedMethods
) {}