package com.example.taskmanager.controller;

import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;

/**
 * Web layer testing of the AuthController (@WebMvcTest, AuthService mocked).
 * The security itself is tested in SecurityConfigTests.
 * @see AuthController
 */
@Disabled("Not implemented yet")
public class AuthControllerTests {

    // ----------------------------------- POST /auth/register

    @Test
    void shouldReturn201AndTheRegisteredUserWhenRegistering() {
    }

    @Test
    void shouldNotReturnThePasswordWhenRegistering() {
    }

    /** Parameterized: missing / blank / too short / too long username, missing / too short / too long password, display name too long. */
    @Test
    void shouldReturn400WhenTheRegisterBodyIsInvalid() {
    }

    @Test
    void shouldReturn409WhenTheUsernameIsAlreadyTaken() {
    }

    // ----------------------------------- POST /auth/login

    @Test
    void shouldReturn200WithTheTokenAndTheUserWhenLoggingIn() {
    }

    /** Parameterized: missing / blank username, missing / blank / too long password. */
    @Test
    void shouldReturn400WhenTheLoginBodyIsInvalid() {
    }

    /** No minimum length on login: a short password is just a wrong one. */
    @Test
    void shouldNotReturn400WhenTheLoginPasswordIsShorterThanTheRegisterMinimum() {
    }

    @Test
    void shouldReturn401WhenTheCredentialsAreInvalid() {
    }
}
