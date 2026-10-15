package com.example.taskmanager.dto.entity.Task;

import com.example.taskmanager.enums.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreateTaskDto {
    @NotBlank(message = "The name of the task should not be empty.")
    @Size(min = 2, max = 256, message = "The name of the task should be between {min} and {max} characters.")
    private String name;

    @Size(max = 2048, message = "The description of the task must contain at most {max} characters.")
    private String description;

    private TaskStatus status;
}
