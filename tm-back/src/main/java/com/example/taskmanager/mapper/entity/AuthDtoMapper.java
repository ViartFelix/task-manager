package com.example.taskmanager.mapper.entity;

import com.example.taskmanager.dto.auth.AuthResponseDto;
import com.example.taskmanager.dto.auth.UserResponseDto;
import com.example.taskmanager.entity.User;
import jakarta.validation.constraints.NotNull;
import org.springframework.stereotype.Component;

@Component
public class AuthDtoMapper {

    public UserResponseDto toUserRegisterResponse(User user) {
        if( null == user ) {
            return null;
        }

        return UserResponseDto.builder()
                .id(user.getId())
                .username(user.getUsername())
                .displayName(user.getDisplayName())
                .build();
    }

    public AuthResponseDto toUserAuthResponse(
            @NotNull String token,
            @NotNull User user
    ) {
        return AuthResponseDto.builder()
                .token(token)
                .displayName(user.getDisplayName())
                .username(user.getUsername())
                .id(user.getId())
                .build();
    }

}
