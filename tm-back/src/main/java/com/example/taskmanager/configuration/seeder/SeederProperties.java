package com.example.taskmanager.configuration.seeder;

import com.example.taskmanager.configuration.seeder.entity.TaskSeederProperties;
import com.example.taskmanager.configuration.seeder.entity.UserSeederProperties;
import jakarta.validation.constraints.NotNull;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "app.seeder")
@EnableConfigurationProperties({UserSeederProperties.class, TaskSeederProperties.class})
public record SeederProperties(
        @NotNull UserSeederProperties user,
        @NotNull TaskSeederProperties task
) {}
