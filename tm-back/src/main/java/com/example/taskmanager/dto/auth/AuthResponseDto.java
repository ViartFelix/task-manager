package com.example.taskmanager.dto.auth;

import com.example.taskmanager.dto.entity.User.ReadUserDto;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuthResponseDto {

    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private String token;

    // User details
    private ReadUserDto user;
}
