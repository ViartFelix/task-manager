package com.example.taskmanager.configuration.security;

import com.example.taskmanager.configuration.jwt.JwtProperties;
import com.example.taskmanager.entity.User;
import com.example.taskmanager.repository.UserRepository;
import com.example.taskmanager.service.JwtService;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Integration testing of the real security chain (@SpringBootTest + @AutoConfigureMockMvc, test profile):
 * SecurityConfig + JwtAuthenticationFilter + JwtService, with real tokens.
 * Replaces the temporary http/security-check.http file.
 * <p>
 * The allowed CORS origin is overridden here because the test profile allows every origin ("*"),
 * which would make the unknown-origin case impossible to test.
 * <p>
 * Each test runs in a transaction that is rolled back, so the users created here do not leak into other tests.
 * <p>
 * Note: MockMvc does not perform the servlet ERROR dispatch to /error, so the "404 instead of 401" tests check
 * the status set by Spring MVC, not the permitAll on the error dispatch itself.
 * @see SecurityConfig
 */
@SpringBootTest(properties = "app.cors.allowed-origins=" + SecurityConfigTests.ALLOWED_ORIGIN)
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
public class SecurityConfigTests {

    static final String ALLOWED_ORIGIN = "http://localhost:4200";

    private static final String PROTECTED_ROUTE = "/user/whoami";
    private static final String PASSWORD = "secure-password";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private JwtProperties jwtProperties;

    // -----------------------------------

    private User givenAPersistedUser(String username) {
        return this.userRepository.saveAndFlush(User.builder()
                .username(username)
                .displayName("Display " + username)
                .password(this.passwordEncoder.encode(PASSWORD))
                .build());
    }

    private ResultActions getWithAuthorization(String url, String authorization) throws Exception {
        return this.mockMvc.perform(get(url).header(HttpHeaders.AUTHORIZATION, authorization));
    }

    private ResultActions postJson(String url, String body) throws Exception {
        return this.mockMvc.perform(post(url)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));
    }

    // ----------------------------------- Protected routes

    @Test
    void shouldReturn401WhenCallingAProtectedRouteWithoutToken() throws Exception {
        this.mockMvc.perform(get(PROTECTED_ROUTE))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void shouldReturn401WhenTheAuthorizationHeaderIsNotABearerToken() throws Exception {
        this.givenAPersistedUser("basic_user");

        // Valid credentials, but HTTP Basic is not an accepted authentication method.
        this.getWithAuthorization(PROTECTED_ROUTE, "Basic YmFzaWNfdXNlcjpzZWN1cmUtcGFzc3dvcmQ=")
                .andExpect(status().isUnauthorized());
    }

    @Test
    void shouldReturn401WhenTheTokenIsMalformed() throws Exception {
        this.getWithAuthorization(PROTECTED_ROUTE, "Bearer not-a-jwt")
                .andExpect(status().isUnauthorized());
    }

    @Test
    void shouldReturn401WhenTheTokenIsExpired() throws Exception {
        User user = this.givenAPersistedUser("expired_user");

        // Same secret as the app, but the token was issued long enough ago to be expired now.
        Instant issuedAt = Instant.now().minusSeconds(this.jwtProperties.expiry() + 60L);
        JwtService pastService = new JwtService(this.jwtProperties, Clock.fixed(issuedAt, ZoneOffset.UTC));

        this.getWithAuthorization(PROTECTED_ROUTE, "Bearer " + pastService.generateToken(user.getId()))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void shouldReturn401WhenTheTokenIsSignedWithAnotherSecret() throws Exception {
        User user = this.givenAPersistedUser("other_secret_user");

        JwtService otherSecretService = new JwtService(
                new JwtProperties("this-is-another-secret-of-at-least-32-chars", this.jwtProperties.expiry()),
                Clock.systemUTC()
        );

        this.getWithAuthorization(PROTECTED_ROUTE, "Bearer " + otherSecretService.generateToken(user.getId()))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void shouldReturn401WhenTheTokenBelongsToADeletedUser() throws Exception {
        User user = this.givenAPersistedUser("deleted_user");
        String token = this.jwtService.generateToken(user.getId());

        this.userRepository.delete(user);
        this.userRepository.flush();

        this.getWithAuthorization(PROTECTED_ROUTE, "Bearer " + token)
                .andExpect(status().isUnauthorized());
    }

    @Test
    void shouldReturn200WhenCallingAProtectedRouteWithAValidToken() throws Exception {
        User user = this.givenAPersistedUser("valid_user");

        this.getWithAuthorization(PROTECTED_ROUTE, "Bearer " + this.jwtService.generateToken(user.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(user.getId()))
                .andExpect(jsonPath("$.username").value("valid_user"));
    }

    // ----------------------------------- Public routes and error dispatch

    @Test
    void shouldAllowAuthRoutesWithoutToken() throws Exception {
        this.postJson("/auth/register", """
                        {"username": "public_user", "password": "%s"}
                        """.formatted(PASSWORD))
                .andExpect(status().isCreated());

        this.postJson("/auth/login", """
                        {"username": "public_user", "password": "%s"}
                        """.formatted(PASSWORD))
                .andExpect(status().isOk());
    }

    @Test
    void shouldReturn404InsteadOf401ForAnUnknownPublicRoute() throws Exception {
        this.mockMvc.perform(get("/auth/does-not-exist"))
                .andExpect(status().isNotFound());
    }

    @Test
    void shouldReturn404InsteadOf401WhenAResourceIsNotFoundWithAValidToken() throws Exception {
        User user = this.givenAPersistedUser("not_found_user");

        this.getWithAuthorization("/task/999999", "Bearer " + this.jwtService.generateToken(user.getId()))
                .andExpect(status().isNotFound());
    }

    // ----------------------------------- CORS

    @Test
    void shouldAcceptACorsPreflightFromAnAllowedOriginWithoutToken() throws Exception {
        this.mockMvc.perform(options("/task")
                        .header(HttpHeaders.ORIGIN, ALLOWED_ORIGIN)
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "GET"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, ALLOWED_ORIGIN));
    }

    @Test
    void shouldRejectACorsPreflightFromAnUnknownOrigin() throws Exception {
        this.mockMvc.perform(options("/task")
                        .header(HttpHeaders.ORIGIN, "http://evil.example.com")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "GET"))
                .andExpect(status().isForbidden())
                .andExpect(header().doesNotExist(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN));
    }

    // ----------------------------------- Full flow

    @Test
    void shouldRegisterLoginAndAccessAProtectedRouteWithTheReturnedToken() throws Exception {
        this.postJson("/auth/register", """
                        {"username": "  Flow User ", "password": "%s", "displayName": "Flow User"}
                        """.formatted(PASSWORD))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.username").value("flow_user"));

        // The login also goes through the username normalisation.
        String loginResponse = this.postJson("/auth/login", """
                        {"username": "FLOW user", "password": "%s"}
                        """.formatted(PASSWORD))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();

        String token = JsonPath.read(loginResponse, "$.token");

        this.getWithAuthorization(PROTECTED_ROUTE, "Bearer " + token)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("flow_user"))
                .andExpect(jsonPath("$.displayName").value("Flow User"));
    }
}
