package com.example.taskmanager.service;

import com.example.taskmanager.dto.auth.AuthResponseDto;
import com.example.taskmanager.dto.auth.LoginRequestDto;
import com.example.taskmanager.dto.auth.RegisterRequestDto;
import com.example.taskmanager.dto.auth.UserResponseDto;
import com.example.taskmanager.entity.User;
import com.example.taskmanager.exception.entity.user.UserAlreadyExistsException;
import com.example.taskmanager.mapper.AuthDtoMapper;
import com.example.taskmanager.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Locale;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository repository;

    private final AuthDtoMapper mapper;

    private final JwtService jwtService;

    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;

    public String normaliseUsername(String username) {
        return username.trim().toLowerCase(Locale.ROOT).replaceAll("\\s+","_");
    }

    public UserResponseDto registerUser(RegisterRequestDto request) throws UserAlreadyExistsException {
        String normalisedUsername = this.normaliseUsername(request.getUsername());

        if (this.repository.findByUsername(normalisedUsername).isPresent()) {
            throw new UserAlreadyExistsException("The username \"" + normalisedUsername + "\" already exists. Please pick another one.");
        }

        User.UserBuilder builder = User.builder()
                .username(normalisedUsername)
                .displayName(request.getDisplayName())
                .password(this.passwordEncoder.encode(request.getPassword()));

        User saved;

        try {
            saved = this.repository.save(builder.build());
        } catch (DataIntegrityViolationException e) {
            throw new UserAlreadyExistsException("The username \"" + normalisedUsername + "\" already exists. Please pick another one.");
        }

        return this.mapper.toUserRegisterResponse(saved);
    }

    public AuthResponseDto loginUser(LoginRequestDto request) throws AuthenticationException {
        String normalisedUsername = this.normaliseUsername(request.getUsername());

        this.authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        normalisedUsername,
                        request.getPassword()
                )
        );

        User loggedIn = this.repository.findByUsername(normalisedUsername)
                .orElseThrow(() -> new BadCredentialsException("Invalid credentials."));

        String token = this.jwtService.generateToken(loggedIn.getId());

        return this.mapper.toUserAuthResponse(token, loggedIn);
    }
}
