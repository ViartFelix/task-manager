package com.example.taskmanager.filter;

import com.example.taskmanager.service.JwtService;
import com.example.taskmanager.service.UserAuthService;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.MalformedJwtException;
import io.jsonwebtoken.security.SignatureException;
import jakarta.servlet.FilterChain;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpHeaders;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

import java.util.List;
import java.util.stream.Stream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

/**
 * Unit testing of the JWT authentication filter.
 * @see JwtAuthenticationFilter
 */
@ExtendWith(MockitoExtension.class)
public class JwtAuthenticationFilterTest {

    private static final String TOKEN = "header.payload.signature";
    private static final int USER_ID = 42;

    @Mock
    private JwtService service;

    @Mock
    private UserAuthService authService;

    @Mock
    private FilterChain filterChain;

    @InjectMocks
    private JwtAuthenticationFilter filter;

    private MockHttpServletRequest request;
    private MockHttpServletResponse response;

    // -----------------------------------

    @BeforeEach
    void beforeEach() {
        this.request = new MockHttpServletRequest();
        this.response = new MockHttpServletResponse();
    }

    @AfterEach
    void afterEach() {
        // The security context is stored per thread: without this, one test would leak into the next.
        SecurityContextHolder.clearContext();
    }

    // -----------------------------------

    private static UserDetails userDetails() {
        return User.withUsername("john_user")
                .password("hashed-password")
                .authorities(List.of())
                .build();
    }

    private void doFilter() throws Exception {
        // doFilter (public) goes through OncePerRequestFilter, which then calls doFilterInternal.
        this.filter.doFilter(this.request, this.response, this.filterChain);
    }

    /** Every request must reach the rest of the chain exactly once, whatever happens in the filter. */
    private void assertChainContinuedOnce() throws Exception {
        verify(this.filterChain, times(1)).doFilter(this.request, this.response);
    }

    private static Authentication currentAuthentication() {
        return SecurityContextHolder.getContext().getAuthentication();
    }

    // -----------------------------------

    @Test
    void shouldContinueTheChainWithoutAuthenticationWhenThereIsNoAuthorizationHeader() throws Exception {
        this.doFilter();

        assertChainContinuedOnce();
        assertThat(currentAuthentication()).isNull();
        verifyNoInteractions(this.service, this.authService);
    }

    @Test
    void shouldContinueTheChainWithoutAuthenticationWhenTheHeaderIsNotABearerToken() throws Exception {
        this.request.addHeader(HttpHeaders.AUTHORIZATION, "Basic am9objpwYXNzd29yZA==");

        this.doFilter();

        assertChainContinuedOnce();
        assertThat(currentAuthentication()).isNull();
        verifyNoInteractions(this.service, this.authService);
    }

    @Test
    void shouldAuthenticateTheUserWhenTheTokenIsValid() throws Exception {
        UserDetails details = userDetails();
        this.request.addHeader(HttpHeaders.AUTHORIZATION, "Bearer " + TOKEN);

        when(this.service.extractUserIdFromToken(TOKEN)).thenReturn(USER_ID);
        when(this.authService.loadUserById(USER_ID)).thenReturn(details);

        this.doFilter();

        assertChainContinuedOnce();

        Authentication authentication = currentAuthentication();
        assertThat(authentication).isInstanceOf(UsernamePasswordAuthenticationToken.class);
        assertThat(authentication.isAuthenticated()).isTrue();
        assertThat(authentication.getPrincipal()).isEqualTo(details);
        // The password must not be kept in the authentication.
        assertThat(authentication.getCredentials()).isNull();
    }

    private static Stream<Arguments> jwtExceptions() {
        return Stream.of(
                Arguments.of("expired", new ExpiredJwtException(null, null, "Expired")),
                Arguments.of("malformed", new MalformedJwtException("Malformed")),
                Arguments.of("wrong signature", new SignatureException("Wrong signature")),
                Arguments.of("string that is not an integer", new NumberFormatException("Not a Number"))
        );
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("jwtExceptions")
    void shouldContinueTheChainWithoutAuthenticationWhenTheTokenIsInvalid(String caseName, RuntimeException exception) throws Exception {
        this.request.addHeader(HttpHeaders.AUTHORIZATION, "Bearer " + TOKEN);

        when(this.service.extractUserIdFromToken(TOKEN)).thenThrow(exception);

        this.doFilter();

        assertChainContinuedOnce();
        assertThat(currentAuthentication()).isNull();
        verifyNoInteractions(this.authService);
    }

    @Test
    void shouldPassAnEmptyTokenToTheServiceWhenTheBearerTokenIsEmpty() throws Exception {
        this.request.addHeader(HttpHeaders.AUTHORIZATION, "Bearer ");

        when(this.service.extractUserIdFromToken("")).thenThrow(new MalformedJwtException("Empty"));

        this.doFilter();

        assertChainContinuedOnce();
        assertThat(currentAuthentication()).isNull();
    }

    @Test
    void shouldContinueTheChainWithoutAuthenticationWhenTheUserNoLongerExists() throws Exception {
        this.request.addHeader(HttpHeaders.AUTHORIZATION, "Bearer " + TOKEN);

        when(this.service.extractUserIdFromToken(TOKEN)).thenReturn(USER_ID);
        when(this.authService.loadUserById(USER_ID)).thenThrow(new UsernameNotFoundException("Not found"));

        this.doFilter();

        assertChainContinuedOnce();
        assertThat(currentAuthentication()).isNull();
    }

    @Test
    void shouldNotReplaceAnExistingAuthentication() throws Exception {
        Authentication existing = new UsernamePasswordAuthenticationToken("already_here", null, List.of());
        SecurityContextHolder.getContext().setAuthentication(existing);
        this.request.addHeader(HttpHeaders.AUTHORIZATION, "Bearer " + TOKEN);

        this.doFilter();

        assertChainContinuedOnce();
        assertThat(currentAuthentication()).isSameAs(existing);
        verifyNoInteractions(this.service, this.authService);
    }
}
