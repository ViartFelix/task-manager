package com.example.taskmanager.service;

import com.example.taskmanager.dto.auth.AuthResponseDto;
import com.example.taskmanager.dto.auth.LoginRequestDto;
import com.example.taskmanager.dto.auth.RegisterRequestDto;
import com.example.taskmanager.dto.auth.UserResponseDto;
import com.example.taskmanager.dto.entity.User.ReadUserDto;
import com.example.taskmanager.entity.User;
import com.example.taskmanager.exception.entity.user.UserAlreadyExistsException;
import com.example.taskmanager.mapper.AuthDtoMapper;
import com.example.taskmanager.repository.UserRepository;
import com.example.taskmanager.support.AppEntityFactory;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.CredentialsExpiredException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;
import java.util.stream.Stream;

import static org.assertj.core.api.AssertionsForClassTypes.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * Unit testing of the AuthService service (Mockito, no Spring context).
 * @see AuthService
 */
@ExtendWith(MockitoExtension.class)
public class AuthServiceTests {

    @Mock
    private UserRepository repository;

    @Mock
    private AuthDtoMapper mapper;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private JwtService jwtService;

    @InjectMocks
    private AuthService service;

    private final AppEntityFactory factory = new AppEntityFactory();

    /**
     * Register request builder pre-filled with valid default values.
     * JUnit creates a new test class instance for each test, so every test gets a fresh builder
     * and can override any field without affecting the other tests.
     */
    private final RegisterRequestDto.RegisterRequestDtoBuilder registerRequestBuilder = RegisterRequestDto.builder()
            .username("normal_user")
            .displayName("John Normal User")
            .password("secure-password");

    private final LoginRequestDto.LoginRequestDtoBuilder loginRequestDtoBuilder = LoginRequestDto.builder()
            .username("user_123")
            .password("password");

    // -----------------------------------

    private User getMockPersistedUser() {
        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(this.repository).save(captor.capture());
        return captor.getValue();
    }

    // ----------------------------------- normaliseUsername

    private static Stream<Arguments> usernameCases() {
        return Stream.of(
                Arguments.of("normal username", "normal-username", "normal-username"),
                Arguments.of("uppercase letters", "NoQZDEM23zd-qd_FSEF", "noqzdem23zd-qd_fsef"),
                Arguments.of("spaces before and after", "  hello-john        ", "hello-john"),
                Arguments.of("replace space between", "hello        john", "hello_john")
        );
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("usernameCases")
    void shouldTrimAndLowerCaseTheUsername(String caseName, String given, String expected) {
        String result = this.service.normaliseUsername(given);
        assertThat(result).isEqualTo(expected);
    }

    // ----------------------------------- registerUser

    @ParameterizedTest(name = "{0}")
    @MethodSource("usernameCases")
    void shouldSaveTheUserWithTheNormalisedUsername(String caseName, String given, String expected) {
        RegisterRequestDto request = RegisterRequestDto.builder()
                .username(given)
                .displayName("Display_" + given)
                .password("password")
                .build();

        // no errors should be thrown
        when(this.repository.findByUsername(expected)).thenReturn(Optional.empty());
        when(this.repository.save(any(User.class)))
                .thenAnswer(invocation -> invocation.<User>getArgument(0).toBuilder().id(1).build());

        this.service.registerUser(request);

        User persisted = this.getMockPersistedUser();

        assertThat(persisted.getUsername()).isEqualTo(expected);
        assertThat(persisted.getDisplayName()).isEqualTo("Display_" + given);

        verify(this.repository).findByUsername(expected);
    }

    @Test
    void shouldHashThePasswordBeforeSavingTheUser() {
        RegisterRequestDto request = this.registerRequestBuilder.password("secure-password").build();

        when(this.repository.findByUsername("normal_user")).thenReturn(Optional.empty());
        when(this.repository.save(any(User.class)))
                .thenAnswer(invocation -> invocation.<User>getArgument(0).toBuilder().id(1).build());
        when(this.passwordEncoder.encode("secure-password")).thenReturn("this-is-a-hashed-password");

        this.service.registerUser(request);

        User persisted = this.getMockPersistedUser();
        assertThat(persisted.getPassword()).isEqualTo("this-is-a-hashed-password");
    }

    private static Stream<Arguments> getDisplayNameCases() {
        return Stream.of(
                Arguments.of("normal", "John user"),
                Arguments.of("null", null)
        );
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("getDisplayNameCases")
    void shouldSaveTheDisplayNameGivenInTheRequest(String caseName, String given) {
        RegisterRequestDto request = this.registerRequestBuilder
                .username("i_am_john")
                .displayName(given)
                .build();

        when(this.repository.findByUsername("i_am_john")).thenReturn(Optional.empty());
        when(this.repository.save(any(User.class)))
                .thenAnswer(invocation -> invocation.<User>getArgument(0).toBuilder().id(1).build());

        this.service.registerUser(request);

        User persisted = this.getMockPersistedUser();
        assertThat(persisted.getDisplayName()).isEqualTo(given);
    }

    @Test
    void shouldReturnTheMappedRegisteredUser() {
        RegisterRequestDto request = this.registerRequestBuilder.build();

        when(this.repository.findByUsername("normal_user")).thenReturn(Optional.empty());
        when(this.repository.save(any(User.class)))
                .thenAnswer(invocation -> invocation.<User>getArgument(0).toBuilder().id(1).build());
        UserResponseDto mapped = this.factory.UserResponseDtoBuilder().build();
        when(this.mapper.toUserRegisterResponse(any(User.class))).thenReturn(mapped);

        UserResponseDto result = this.service.registerUser(request);

        // the service must return exactly what the mapper produced...
        assertThat(result).isSameAs(mapped);

        // ...and the mapper must have received the saved user (with its generated id).
        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(this.mapper).toUserRegisterResponse(captor.capture());

        assertThat(captor.getValue().getId()).isEqualTo(1);
        assertThat(captor.getValue().getUsername()).isEqualTo("normal_user");
    }

    @Test
    void shouldThrowUserAlreadyExistsExceptionAndNotSaveWhenTheUsernameIsAlreadyTaken() {
        RegisterRequestDto request = this.registerRequestBuilder.build();

        // what the repository will return when finding the user.
        User foundUser = this.factory.userBuilder().username("normal_user").build();

        when(this.repository.findByUsername("normal_user")).thenReturn(Optional.of(foundUser));

        UserAlreadyExistsException exception = assertThrows(
                UserAlreadyExistsException.class,
                () -> this.service.registerUser(request)
        );

        assertThat(exception.getMessage())
                .isEqualTo("The username \"normal_user\" already exists. Please pick another one.");

        verifyNoInteractions(this.passwordEncoder);
        verifyNoMoreInteractions(this.repository);
    }

    @Test
    void shouldThrowUserAlreadyExistsExceptionWhenTheDatabaseRejectsADuplicateUsername() {
        RegisterRequestDto request = this.registerRequestBuilder.build();

        when(this.repository.findByUsername("normal_user")).thenReturn(Optional.empty());
        when(this.repository.save(any(User.class)))
                .thenThrow(new DataIntegrityViolationException("Unique constraint not respected!"));

        UserAlreadyExistsException exception = assertThrows(
                UserAlreadyExistsException.class,
                () -> this.service.registerUser(request)
        );

        assertThat(exception.getMessage())
                .isEqualTo("The username \"normal_user\" already exists. Please pick another one.");

        verifyNoInteractions(this.mapper);
    }

    // ----------------------------------- loginUser

    @ParameterizedTest(name = "{0}")
    @MethodSource("usernameCases")
    void shouldAuthenticateWithTheNormalisedUsernameAndTheRawPassword(String caseName, String given, String expected) {
        LoginRequestDto request = this.loginRequestDtoBuilder.username(given).password("password").build();

        User user = this.factory.userBuilder().username(expected).build();
        when(this.repository.findByUsername(expected)).thenReturn(Optional.of(user));

        this.service.loginUser(request);

        ArgumentCaptor<Authentication> captor = ArgumentCaptor.forClass(Authentication.class);
        verify(this.authenticationManager).authenticate(captor.capture());

        assertThat(captor.getValue().getPrincipal()).isEqualTo(expected);
        assertThat(captor.getValue().getCredentials()).isEqualTo("password");
    }

    @Test
    void shouldGenerateTheTokenForTheIdOfTheLoggedInUser() {
        LoginRequestDto request = this.loginRequestDtoBuilder.username("john_user").build();

        User user = this.factory.userBuilder().id(79).username("john_user").build();
        when(this.repository.findByUsername("john_user")).thenReturn(Optional.of(user));

        this.service.loginUser(request);

        verify(this.jwtService).generateToken(79);
    }

    @Test
    void shouldReturnTheTokenAndTheLoggedInUser() {
        LoginRequestDto request = this.loginRequestDtoBuilder.username("john_user").build();

        User user = this.factory.userBuilder()
                .id(79)
                .displayName("John User #2")
                .username("john_user")
                .build();

        when(this.repository.findByUsername("john_user")).thenReturn(Optional.of(user));
        when(this.jwtService.generateToken(79)).thenReturn("mocked.token.user");

        AuthResponseDto authResponse = AuthResponseDto.builder()
                .token("mocked.token.user")
                .user(ReadUserDto.builder()
                        .displayName("Normal User #5")
                        .username("john_user")
                        .id(92471)
                        .build()
                )
                .build();

        when(this.mapper.toUserAuthResponse("mocked.token.user", user)).thenReturn(authResponse);

        AuthResponseDto result = this.service.loginUser(request);
        assertThat(result).isSameAs(authResponse);
    }

    @Test
    void shouldPropagateTheAuthenticationExceptionAndNotGenerateATokenWhenTheCredentialsAreInvalid() {
        CredentialsExpiredException expectedException = new CredentialsExpiredException("This username is invalid !");

        when(this.authenticationManager.authenticate(any(Authentication.class))).thenThrow(expectedException);

        AuthenticationException exception = assertThrows(
                AuthenticationException.class,
                () -> this.service.loginUser(this.loginRequestDtoBuilder.build())
        );

        assertThat(exception).isSameAs(expectedException);

        verifyNoInteractions(this.repository, this.jwtService, this.mapper);
    }

    @Test
    void shouldThrowBadCredentialsExceptionWhenTheUserCannotBeFoundAfterAuthentication() {
        LoginRequestDto request = this.loginRequestDtoBuilder.username("john_user").build();

        when(this.repository.findByUsername("john_user")).thenReturn(Optional.empty());

        BadCredentialsException exception = assertThrows(
                BadCredentialsException.class,
                () -> this.service.loginUser(request)
        );
        assertThat(exception.getMessage()).isEqualTo("Invalid credentials.");

        verifyNoInteractions(this.jwtService, this.mapper);
    }
}
