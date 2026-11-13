package com.example.taskmanager.support;

import com.example.taskmanager.dto.auth.UserResponseDto;
import com.example.taskmanager.entity.Task;
import com.example.taskmanager.entity.User;
import com.example.taskmanager.enums.TaskStatus;

import java.time.LocalDateTime;

/**
 * Class for creating entities.
 */
public class AppEntityFactory {

    private Integer taskNextId = 1;
    private Integer userNextId = 1;

    public Task.TaskBuilder taskBuilder() {
        int id = this.taskNextId++;
        LocalDateTime now = LocalDateTime.now();

        return Task.builder()
                .id(id)
                .name("Task #" + id)
                .status(TaskStatus.TODO)
                .createdAt(now)
                .updatedAt(now);
    }

    public User.UserBuilder userBuilder() {
        int id = this.userNextId++;
        LocalDateTime now = LocalDateTime.now();

        return User.builder()
                .id(id)
                .username("user_" + id)
                .displayName("User #" + id)
                .password("password")
                .createdAt(now)
                .updatedAt(now);
    }

    public UserResponseDto.UserResponseDtoBuilder UserResponseDtoBuilder() {
        return UserResponseDto.builder()
                .id(5)
                .displayName("John User")
                .username("normal-user");
    }
}
