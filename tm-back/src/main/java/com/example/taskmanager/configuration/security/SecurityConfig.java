package com.example.taskmanager.configuration.security;

import com.example.taskmanager.filter.JwtAuthenticationFilter;
import com.example.taskmanager.service.JwtService;
import com.example.taskmanager.service.UserAuthService;
import jakarta.servlet.DispatcherType;
import lombok.AllArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@AllArgsConstructor
public class SecurityConfig {

    private final JwtService jwtService;
    private final UserAuthService authService;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration configuration) {
        return configuration.getAuthenticationManager();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) {
        return http
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(
                        (session) -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )
                .authorizeHttpRequests((auth) -> {
                    // allows anyone to see the error page, thus avoiding a 401 when a
                    // 5XX or 4XX error occurs.
                    auth.dispatcherTypeMatchers(DispatcherType.ERROR).permitAll();
                    auth.requestMatchers("/error").permitAll();

                    // For login, register, and any other authentication-related operations.
                    auth.requestMatchers("/auth/**").permitAll();

                    // Require auth.
                    auth.anyRequest().authenticated();
                })
                .exceptionHandling(e ->
                        // 403 -> 401 when not auth: correct HTTP status code for when the user is not auth.
                        e.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED))
                )
                // use CorsConfig
                .cors(Customizer.withDefaults())
                .addFilterBefore(
                        new JwtAuthenticationFilter(this.jwtService, this.authService),
                        UsernamePasswordAuthenticationFilter.class
                )
                .build();
    }
}
