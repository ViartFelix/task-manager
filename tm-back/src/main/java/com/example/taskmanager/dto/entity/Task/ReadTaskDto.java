package com.example.taskmanager.dto.entity.Task;

import com.example.taskmanager.enums.TaskStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReadTaskDto {
    private Integer id;
    private String name;
    private String description;
    private TaskStatus status;
    private Integer difficulty;
    private Integer time;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
