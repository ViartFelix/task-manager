package com.example.taskmanager.mapper;

import com.example.taskmanager.dto.auth.AuthResponseDto;
import com.example.taskmanager.dto.auth.UserResponseDto;
import com.example.taskmanager.entity.User;
import com.example.taskmanager.mapper.entity.UserMapper;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class AuthDtoMapper {

    private final UserMapper userMapper;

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
                .user(this.userMapper.toDto(user))
                .build();
    }

}
