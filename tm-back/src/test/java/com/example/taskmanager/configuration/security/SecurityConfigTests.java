package com.example.taskmanager.configuration.security;

import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;

/**
 * Integration testing of the real security chain (@SpringBootTest + @AutoConfigureMockMvc, test profile):
 * SecurityConfig + JwtAuthenticationFilter + JwtService, with real tokens.
 * Replaces the temporary http/security-check.http file.
 * @see SecurityConfig
 */
@Disabled("Not implemented yet")
public class SecurityConfigTests {

    // ----------------------------------- Protected routes

    @Test
    void shouldReturn401WhenCallingAProtectedRouteWithoutToken() {
    }

    @Test
    void shouldReturn401WhenTheAuthorizationHeaderIsNotABearerToken() {
    }

    @Test
    void shouldReturn401WhenTheTokenIsMalformed() {
    }

    @Test
    void shouldReturn401WhenTheTokenIsExpired() {
    }

    @Test
    void shouldReturn401WhenTheTokenIsSignedWithAnotherSecret() {
    }

    @Test
    void shouldReturn401WhenTheTokenBelongsToADeletedUser() {
    }

    @Test
    void shouldReturn200WhenCallingAProtectedRouteWithAValidToken() {
    }

    // ----------------------------------- Public routes and error dispatch

    @Test
    void shouldAllowAuthRoutesWithoutToken() {
    }

    @Test
    void shouldReturn404InsteadOf401ForAnUnknownPublicRoute() {
    }

    @Test
    void shouldReturn404InsteadOf401WhenAResourceIsNotFoundWithAValidToken() {
    }

    // ----------------------------------- CORS

    @Test
    void shouldAcceptACorsPreflightFromAnAllowedOriginWithoutToken() {
    }

    @Test
    void shouldRejectACorsPreflightFromAnUnknownOrigin() {
    }

    // ----------------------------------- Full flow

    @Test
    void shouldRegisterLoginAndAccessAProtectedRouteWithTheReturnedToken() {
    }
}
