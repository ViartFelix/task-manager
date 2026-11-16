package com.example.taskmanager.support;

import com.example.taskmanager.configuration.security.SecurityConfig;
import com.example.taskmanager.service.JwtService;
import com.example.taskmanager.service.UserAuthService;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * Imports the real {@link SecurityConfig} into a {@code @WebMvcTest} slice.
 * <p>
 * A {@code @WebMvcTest} does not pick up {@code @Configuration} classes: without this annotation, the slice runs
 * with Spring Boot's default security (CSRF enabled, every route authenticated), which is not what the app uses.
 * <p>
 * {@link JwtService} and {@link UserAuthService} are only needed by {@link SecurityConfig} to build the JWT filter,
 * so they are mocked here: slice tests authenticate with {@code @WithMockUser} instead of real tokens
 * (real tokens are covered by {@code SecurityConfigTests}).
 */
@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
@Documented
@Import(SecurityConfig.class)
@MockitoBean(types = {JwtService.class, UserAuthService.class})
public @interface ImportAppSecurity {
}
