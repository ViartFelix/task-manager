package com.example.taskmanager.dto.entity.User;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Represents a user.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReadUserDto {
    private String username;
    private String displayName;
    private Integer id;
}
