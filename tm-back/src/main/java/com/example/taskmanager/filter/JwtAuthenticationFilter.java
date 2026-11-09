package com.example.taskmanager.filter;

import com.example.taskmanager.service.JwtService;
import com.example.taskmanager.service.UserAuthService;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService service;
    private final UserAuthService authService;

    private static final String BEARER_PREFIX = "Bearer ";

    public JwtAuthenticationFilter(JwtService service, UserAuthService authService) {
        this.service = service;
        this.authService = authService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) throws ServletException, IOException {
        String authorization = request.getHeader(HttpHeaders.AUTHORIZATION);
        boolean alreadyAuthenticated = (null != SecurityContextHolder.getContext().getAuthentication());

        if( null == authorization || !authorization.startsWith(BEARER_PREFIX) || alreadyAuthenticated ) {
            filterChain.doFilter(request, response);
            return;
        }

        String token = authorization.substring(BEARER_PREFIX.length());

        UserDetails details;

        try {
            details = this.authService.loadUserById(this.service.extractUserIdFromToken(token));
        }
        // NumberFormatException because of the conversion from String to Integer.
        catch (UsernameNotFoundException | JwtException | NumberFormatException e) {
            filterChain.doFilter(request, response);
            return;
        }

        UsernamePasswordAuthenticationToken authenticationToken = new UsernamePasswordAuthenticationToken(
                details, null, details.getAuthorities()
        );

        SecurityContextHolder.getContext().setAuthentication(authenticationToken);

        filterChain.doFilter(request, response);
    }
}
