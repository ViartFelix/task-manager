package com.example.taskmanager.dto.entity.Task;

import com.example.taskmanager.enums.TaskStatus;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import static com.example.taskmanager.service.TaskService.*;
import static com.example.taskmanager.service.TaskService.MAX_TASK_TIME_ESTIMATE;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateTaskDto {
    @NotBlank(message = "The name of the task should not be empty.")
    @Size(min = 2, max = 256, message = "The name of the task should be between {min} and {max} characters.")
    private String name;

    @Size(max = 2048, message = "The description of the task must contain at most {max} characters.")
    private String description;

    private TaskStatus status;

    @Min(value = MIN_TASK_DIFFICULTY, message = "The difficulty should not be bellow {value}.")
    @Max(value = MAX_TASK_DIFFICULTY, message = "The difficulty should not be above {value}.")
    private Integer difficulty;

    @Min(value = MIN_TASK_TIME_ESTIMATE, message = "The time estimate should not be bellow {value}.")
    @Max(value = MAX_TASK_TIME_ESTIMATE, message = "The time estimate should not be above {value}.")
    private Integer time;
}
