package com.example.taskmanager.dto.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RegisterRequestDto {

    // The uniqueness of the username will be done in the service.
    @NotBlank(message = "The username is required.")
    @Size(min = 3, max = 255, message = "The username should be between {min} and {max} characters.")
    private String username;

    @NotBlank(message = "The password is required.")
    @Size(min = 8, max = 72, message = "The password should be between {min} and {max} characters.")
    @EqualsAndHashCode.Exclude
    @ToString.Exclude
    private String password;

    @Size(max = 255, message = "The display name must not have more than {max} characters.")
    private String displayName;

}
