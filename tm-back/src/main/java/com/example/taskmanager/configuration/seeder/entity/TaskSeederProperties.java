package com.example.taskmanager.configuration.seeder.entity;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import org.springframework.boot.context.properties.ConfigurationProperties;

@Valid
@ConfigurationProperties(prefix = "app.seeder.task")
public record TaskSeederProperties(
        @NotNull @Min(0) Integer count
) {
}
