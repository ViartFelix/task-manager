package com.example.taskmanager.configuration.seeder.entity;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "app.seeder.user")
public record UserSeederProperties(
        @NotEmpty String password,
        @NotNull @Min(0) Integer count
) {
}
