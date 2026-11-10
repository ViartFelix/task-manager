package com.example.taskmanager.dto.auth;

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
    private String username;
    private String displayName;
    private Integer id;

}
