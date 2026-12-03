package com.example.taskmanager.service;

import com.example.taskmanager.configuration.jwt.JwtProperties;
import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Instant;
import java.util.Date;

@Service
public class JwtService {
    private final JwtProperties properties;
    private final Clock clock;

    private final SecretKey key;
    private final JwtParser parser;

    public JwtService(JwtProperties properties, Clock clock) {
        this.properties = properties;
        this.clock = clock;

        this.key = Keys.hmacShaKeyFor(properties.secret().getBytes(StandardCharsets.UTF_8));
        this.parser = Jwts.parser()
                .verifyWith(this.key)
                // Expiration is checked against the same clock used to generate tokens.
                .clock(() -> Date.from(this.clock.instant()))
                .build();
    }

    /**
     * Generates a new JWT Token.
     */
    public String generateToken(int userId) {
        Instant now = Instant.now(this.clock);
        Instant expiry = now.plusSeconds(this.properties.expiry());

        return Jwts.builder()
                .subject(String.valueOf(userId))
                .issuedAt(Date.from(now))
                .expiration(Date.from(expiry))
                .signWith(this.key)
                .compact();
    }

    /**
     * Extracts the User ID from the given JWT Token
     */
    public Integer extractUserIdFromToken(String token) {
        Jws<Claims> decoded = this.verifyAndGetJwtTokenContents(token);

        return Integer.valueOf(decoded.getPayload().getSubject());
    }

    /**
     * Verifies the JWT Token and throw a matching exception if the token is either malformed, invalid or is expired.
     * Returns the decoded Jwt
     */
    private Jws<Claims> verifyAndGetJwtTokenContents(String token) throws JwtException {
        if( null == token || token.isBlank() ) {
            throw new MalformedJwtException("This JWT token is not valid.");
        }

        return this.parser.parseSignedClaims(token);
    }
}
