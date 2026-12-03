package com.example.taskmanager.dto.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LoginRequestDto {

    @NotBlank(message = "The username is required.")
    @Size(max = 255, message = "The username must be less than {max} characters.")
    private String username;

    @NotBlank(message = "The password is required.")
    @Size(max = 72, message = "The password must be less than {max} characters.")
    @EqualsAndHashCode.Exclude
    @ToString.Exclude
    private String password;

}
