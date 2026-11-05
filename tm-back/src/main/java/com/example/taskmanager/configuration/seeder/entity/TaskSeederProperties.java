package com.example.taskmanager.configuration.seeder.entity;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "app.seeder.task")
public record TaskSeederProperties(
        @NotNull @Min(0) Integer count
) {
}
