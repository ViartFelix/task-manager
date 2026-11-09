package com.example.taskmanager.service;

import com.example.taskmanager.configuration.jwt.JwtProperties;
import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import io.jsonwebtoken.security.SignatureException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Date;
import java.util.stream.Stream;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

public class JwtServiceTests {

    private JwtService service;

    private static final String JWT_PROPERTIES_SECRET = "abcdefghijklmnopqrstuvwxyz0123456789";
    private static final int JWT_PROPERTIES_EXPIRY = 3600;

    private static final JwtProperties PROPERTIES = new JwtProperties(
            JWT_PROPERTIES_SECRET,
            JWT_PROPERTIES_EXPIRY
    );

    /** Fixed "now" used by the service; whole seconds, because a JWT stores dates to the second. */
    private static final Instant FIXED_NOW = Instant.parse("2018-10-15T14:31:47Z");
    private static final Clock FIXED_CLOCK = Clock.fixed(FIXED_NOW, ZoneOffset.UTC);

    private final SecretKey key = Keys.hmacShaKeyFor(JWT_PROPERTIES_SECRET.getBytes(StandardCharsets.UTF_8));

    /** Test-side parser, using the same fixed clock (otherwise a 2018 token would be seen as expired). */
    private final JwtParser parser = Jwts.parser()
            .verifyWith(key)
            .clock(() -> Date.from(FIXED_CLOCK.instant()))
            .build();

    // -----------------------------------

    @BeforeEach
    void beforeEach() {
        this.service = serviceWithClock(FIXED_CLOCK);
    }

    // -----------------------------------

    private Jws<Claims> decodeToken(String token) {
        return this.parser.parseSignedClaims(token);
    }

    /**
     * Creates a JwtService with the test properties (same secret and expiry) but a custom clock.
     */
    private static JwtService serviceWithClock(Clock clock) {
        return new JwtService(PROPERTIES, clock);
    }

    // -----------------------------------

    @Test
    void shouldGenerateAJwtTokenWithTheCorrectSubject() {
        String result = this.service.generateToken(5934);

        Jws<Claims> decoded = this.decodeToken(result);

        assertEquals("5934", decoded.getPayload().getSubject());
    }

    @Test
    void shouldGenerateAJwtTokenWithTheCorrectExpiryAndIssuedAtDates() {
        String result = this.service.generateToken(5934);

        Claims claims = this.decodeToken(result).getPayload();

        assertEquals(FIXED_NOW, claims.getIssuedAt().toInstant());
        assertEquals(FIXED_NOW.plusSeconds(JWT_PROPERTIES_EXPIRY), claims.getExpiration().toInstant());
    }

    @Test
    void shouldExtractTheUserIdFromAGeneratedToken() {
        String token = this.service.generateToken(5934);

        Integer result = this.service.extractUserIdFromToken(token);

        assertEquals(5934, result);
    }

    private static Stream<Arguments> invalidTokens() {
        return Stream.of(
                Arguments.of("only spaces", " ".repeat(32)),
                Arguments.of("empty string", ""),
                Arguments.of("null", null),
                Arguments.of("not a JWT", "not-a-jwt")
        );
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("invalidTokens")
    void shouldThrowMalformedJwtExceptionIfTheTokenIsInvalid(String caseName, String token) {
        assertThrows(
                MalformedJwtException.class,
                () -> this.service.extractUserIdFromToken(token)
        );
    }

    @Test
    void shouldThrowSignatureExceptionIfTheGivenTokenIsNotSignedWithTheSameSecret() {
        SecretKey otherKey = Keys.hmacShaKeyFor(
                "helloIAmASecretKeyYepeehelloIAmASecretKeyYepee".getBytes(StandardCharsets.UTF_8)
        );

        String tokenWithOtherKey = Jwts.builder()
                .subject("123")
                .signWith(otherKey)
                .compact();

        assertThrows(
                SignatureException.class,
                () -> this.service.extractUserIdFromToken(tokenWithOtherKey)
        );
    }

    @Test
    void shouldThrowExpiredJwtExceptionWhenDecodingAnExpiredJwtToken() {
        String token = this.service.generateToken(5874);

        // Same secret, but "now" is one second after the token's expiration.
        JwtService serviceAfterExpiration = serviceWithClock(
                Clock.fixed(FIXED_NOW.plusSeconds(JWT_PROPERTIES_EXPIRY + 1), ZoneOffset.UTC)
        );

        assertThrows(
                ExpiredJwtException.class,
                () -> serviceAfterExpiration.extractUserIdFromToken(token)
        );
    }

    @Test
    void shouldThrowSignatureExceptionWhenThePayloadIsChangedButTheSignatureIsKept() {
        // A JWT is "header.payload.signature"
        String[] originalParts = this.service.generateToken(5963).split("\\.");
        String[] otherParts = this.service.generateToken(1).split("\\.");

        // Simulates an attacker swapping the user ID while keeping the original signature.
        String tamperedToken = originalParts[0] + "." + otherParts[1] + "." + originalParts[2];

        assertThrows(
                SignatureException.class,
                () -> this.service.extractUserIdFromToken(tamperedToken)
        );
    }
}
