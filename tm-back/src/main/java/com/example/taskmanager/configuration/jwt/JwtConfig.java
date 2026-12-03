package com.example.taskmanager.configuration.jwt;

import lombok.AllArgsConstructor;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@EnableConfigurationProperties(JwtProperties.class)
@AllArgsConstructor
public class JwtConfig {
}
