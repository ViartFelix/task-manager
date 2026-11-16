package com.example.taskmanager.controller;

import com.example.taskmanager.dto.auth.AuthResponseDto;
import com.example.taskmanager.dto.auth.LoginRequestDto;
import com.example.taskmanager.dto.auth.RegisterRequestDto;
import com.example.taskmanager.dto.auth.UserResponseDto;
import com.example.taskmanager.dto.entity.User.ReadUserDto;
import com.example.taskmanager.exception.entity.user.UserAlreadyExistsException;
import com.example.taskmanager.service.AuthService;
import com.example.taskmanager.support.ImportAppSecurity;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.util.stream.Stream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Web layer testing of the AuthController (@WebMvcTest, AuthService mocked).
 * The security itself is tested in SecurityConfigTests.
 * @see AuthController
 */
@WebMvcTest(controllers = AuthController.class)
@ImportAppSecurity
@ActiveProfiles("test")
public class AuthControllerTests {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AuthService service;

    private static final String VALID_REGISTER_BODY = """
            {"username": "normal_user", "password": "secure-password", "displayName": "John Normal User"}
            """;

    private static final String VALID_LOGIN_BODY = """
            {"username": "normal_user", "password": "secure-password"}
            """;

    // -----------------------------------

    private ResultActions postJson(String url, String body) throws Exception {
        return this.mockMvc.perform(post(url)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));
    }

    // ----------------------------------- POST /auth/register

    @Test
    void shouldReturn201AndTheRegisteredUserWhenRegistering() throws Exception {
        UserResponseDto registered = UserResponseDto.builder()
                .id(12)
                .username("normal_user")
                .displayName("John Normal User")
                .build();

        when(this.service.registerUser(any(RegisterRequestDto.class))).thenReturn(registered);

        this.postJson("/auth/register", VALID_REGISTER_BODY)
                .andExpect(status().isCreated())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.id").value(12))
                .andExpect(jsonPath("$.username").value("normal_user"))
                .andExpect(jsonPath("$.displayName").value("John Normal User"));

        // the body must reach the service untouched (the normalisation is the service's job).
        ArgumentCaptor<RegisterRequestDto> captor = ArgumentCaptor.forClass(RegisterRequestDto.class);
        verify(this.service).registerUser(captor.capture());
        verifyNoMoreInteractions(this.service);

        assertThat(captor.getValue().getUsername()).isEqualTo("normal_user");
        assertThat(captor.getValue().getPassword()).isEqualTo("secure-password");
        assertThat(captor.getValue().getDisplayName()).isEqualTo("John Normal User");
    }

    @Test
    void shouldNotReturnThePasswordWhenRegistering() throws Exception {
        when(this.service.registerUser(any(RegisterRequestDto.class)))
                .thenReturn(UserResponseDto.builder().id(1).username("normal_user").build());

        this.postJson("/auth/register", VALID_REGISTER_BODY)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.password").doesNotExist())
                .andExpect(content().string(not(containsString("secure-password"))));
    }

    private static Stream<Arguments> invalidRegisterBodies() {
        return Stream.of(
                Arguments.of("missing username", "{\"password\": \"secure-password\"}"),
                Arguments.of("blank username", "{\"username\": \"   \", \"password\": \"secure-password\"}"),
                Arguments.of("username too short", "{\"username\": \"ab\", \"password\": \"secure-password\"}"),
                Arguments.of(
                        "username too long",
                        "{\"username\": \"" + "a".repeat(256) + "\", \"password\": \"secure-password\"}"
                ),
                Arguments.of("missing password", "{\"username\": \"normal_user\"}"),
                Arguments.of("blank password", "{\"username\": \"normal_user\", \"password\": \"        \"}"),
                Arguments.of("password too short", "{\"username\": \"normal_user\", \"password\": \"1234567\"}"),
                Arguments.of(
                        "password too long",
                        "{\"username\": \"normal_user\", \"password\": \"" + "a".repeat(73) + "\"}"
                ),
                Arguments.of(
                        "display name too long",
                        "{\"username\": \"normal_user\", \"password\": \"secure-password\", \"displayName\": \""
                                + "a".repeat(256) + "\"}"
                ),
                Arguments.of("malformed json", "{\"username\": ")
        );
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("invalidRegisterBodies")
    void shouldReturn400WhenTheRegisterBodyIsInvalid(String caseName, String body) throws Exception {
        this.postJson("/auth/register", body)
                .andExpect(status().isBadRequest());

        verifyNoInteractions(this.service);
    }

    @Test
    void shouldReturn409WhenTheUsernameIsAlreadyTaken() throws Exception {
        when(this.service.registerUser(any(RegisterRequestDto.class)))
                .thenThrow(new UserAlreadyExistsException("Already exists!"));

        this.postJson("/auth/register", VALID_REGISTER_BODY)
                .andExpect(status().isConflict())
                .andExpect(status().reason(
                        "The user with the username \"normal_user\" already exists. Please pick another username."
                ));
    }

    // ----------------------------------- POST /auth/login

    @Test
    void shouldReturn200WithTheTokenAndTheUserWhenLoggingIn() throws Exception {
        AuthResponseDto loggedIn = AuthResponseDto.builder()
                .token("header.payload.signature")
                .user(ReadUserDto.builder()
                        .id(7)
                        .username("normal_user")
                        .displayName("John Normal User")
                        .build())
                .build();

        when(this.service.loginUser(any(LoginRequestDto.class))).thenReturn(loggedIn);

        this.postJson("/auth/login", VALID_LOGIN_BODY)
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.token").value("header.payload.signature"))
                .andExpect(jsonPath("$.user.id").value(7))
                .andExpect(jsonPath("$.user.username").value("normal_user"))
                .andExpect(jsonPath("$.user.displayName").value("John Normal User"))
                .andExpect(jsonPath("$.user.password").doesNotExist());

        ArgumentCaptor<LoginRequestDto> captor = ArgumentCaptor.forClass(LoginRequestDto.class);
        verify(this.service).loginUser(captor.capture());
        verifyNoMoreInteractions(this.service);

        assertThat(captor.getValue().getUsername()).isEqualTo("normal_user");
        assertThat(captor.getValue().getPassword()).isEqualTo("secure-password");
    }

    private static Stream<Arguments> invalidLoginBodies() {
        return Stream.of(
                Arguments.of("missing username", "{\"password\": \"secure-password\"}"),
                Arguments.of("blank username", "{\"username\": \"   \", \"password\": \"secure-password\"}"),
                Arguments.of(
                        "username too long",
                        "{\"username\": \"" + "a".repeat(256) + "\", \"password\": \"secure-password\"}"
                ),
                Arguments.of("missing password", "{\"username\": \"normal_user\"}"),
                Arguments.of("blank password", "{\"username\": \"normal_user\", \"password\": \"   \"}"),
                Arguments.of(
                        "password too long",
                        "{\"username\": \"normal_user\", \"password\": \"" + "a".repeat(73) + "\"}"
                ),
                Arguments.of("malformed json", "{\"username\": ")
        );
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("invalidLoginBodies")
    void shouldReturn400WhenTheLoginBodyIsInvalid(String caseName, String body) throws Exception {
        this.postJson("/auth/login", body)
                .andExpect(status().isBadRequest());

        verifyNoInteractions(this.service);
    }

    /** No minimum length on login: a short password is just a wrong one. */
    @Test
    void shouldNotReturn400WhenTheLoginPasswordIsShorterThanTheRegisterMinimum() throws Exception {
        when(this.service.loginUser(any(LoginRequestDto.class)))
                .thenReturn(AuthResponseDto.builder().token("a.b.c").build());

        this.postJson("/auth/login", "{\"username\": \"normal_user\", \"password\": \"a\"}")
                .andExpect(status().isOk());

        verify(this.service).loginUser(any(LoginRequestDto.class));
    }

    @Test
    void shouldReturn401WhenTheCredentialsAreInvalid() throws Exception {
        when(this.service.loginUser(any(LoginRequestDto.class)))
                .thenThrow(new BadCredentialsException("Bad credentials"));

        this.postJson("/auth/login", VALID_LOGIN_BODY)
                .andExpect(status().isUnauthorized())
                .andExpect(status().reason("Invalid credentials."))
                .andExpect(jsonPath("$.token").doesNotExist());
    }
}
