package com.example.taskmanager.mapper.entity;

import com.example.taskmanager.dto.entity.Task.CreateTaskDto;
import com.example.taskmanager.dto.entity.Task.ReadTaskDto;
import com.example.taskmanager.entity.Task;
import com.example.taskmanager.enums.TaskStatus;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Unit testing of the TaskMapper
 * @see TaskMapper
 */
public class TaskMapperTests {

    private final TaskMapper mapper = new TaskMapper();

    private final LocalDateTime MOCKED_NOW = LocalDateTime.now();

    // ----- toDto -----

    @Test
    void toDtoMethodShouldReturnNullWhenTheGivenTaskIsNull() {
        assertThat(this.mapper.toDto(null)).isNull();
    }

    @Test
    void toDtoMethodShouldReturnAReadTaskDtoWithAllFields() {
        Task normalTask = Task.builder()
                .id(1)
                .name("Eat with Vincent")
                .description("At peppino's")
                .status(TaskStatus.DONE)
                .difficulty(3)
                .time(8)
                .createdAt(MOCKED_NOW)
                .updatedAt(MOCKED_NOW)
                .build();

        ReadTaskDto result = this.mapper.toDto(normalTask);

        assertThat(result.getId()).isEqualTo(1);
        assertThat(result.getName()).isEqualTo("Eat with Vincent");
        assertThat(result.getDescription()).isEqualTo("At peppino's");
        assertThat(result.getStatus()).isEqualTo(TaskStatus.DONE);
        assertThat(result.getDifficulty()).isEqualTo(3);
        assertThat(result.getTime()).isEqualTo(8);
        assertThat(result.getCreatedAt().toString()).isEqualTo(MOCKED_NOW.toString());
        assertThat(result.getUpdatedAt().toString()).isEqualTo(MOCKED_NOW.toString());
    }

    @Test
    void toDtoMethodShouldReturnAReadTaskDtoWithoutOptionalFields() {
        Task noOptionalFieldsTask = Task.builder()
                .id(99)
                .name("Go to the cinema")
                .status(TaskStatus.IN_PROGRESS)
                .createdAt(MOCKED_NOW)
                .description(null)
                .difficulty(null)
                .time(null)
                .updatedAt(null)
                .build();

        ReadTaskDto result = this.mapper.toDto(noOptionalFieldsTask);

        assertThat(result.getId()).isEqualTo(99);
        assertThat(result.getName()).isEqualTo("Go to the cinema");
        assertThat(result.getStatus()).isEqualTo(TaskStatus.IN_PROGRESS);
        assertThat(result.getCreatedAt().toString()).isEqualTo(MOCKED_NOW.toString());

        assertThat(result.getDescription()).isNull();
        assertThat(result.getDifficulty()).isNull();
        assertThat(result.getTime()).isNull();
        assertThat(result.getUpdatedAt()).isNull();
    }

    // ----- toEntity -----

    @Test
    void toEntityMethodShouldReturnNullWhenTheGivenDtoIsNull() {
        assertThat(this.mapper.toEntity(null)).isNull();
    }

    @Test
    void toEntityMethodShouldReturnATaskWithAllFieldsAndNotSetIdAndTimestamps() {
        CreateTaskDto allFields = CreateTaskDto.builder()
                .name("Go pet the cute dog")
                .description("The cute golden retriever")
                .status(TaskStatus.TODO)
                .difficulty(11)
                .time(2)
                .build();

        Task result = this.mapper.toEntity(allFields);

        // dto fields
        assertThat(result.getName()).isEqualTo("Go pet the cute dog");
        assertThat(result.getDescription()).isEqualTo("The cute golden retriever");
        assertThat(result.getStatus()).isEqualTo(TaskStatus.TODO);
        assertThat(result.getDifficulty()).isEqualTo(11);
        assertThat(result.getTime()).isEqualTo(2);

        // fields that should not be touched
        assertThat(result.getId()).isNull();
        assertThat(result.getCreatedAt()).isNull();
        assertThat(result.getUpdatedAt()).isNull();
    }

    @Test
    void toEntityMethodShouldReturnATaskWithoutOptionalFieldsAndNotSetIdAndTimestamps() {
        CreateTaskDto noOptionalFields = CreateTaskDto.builder()
                .name("Go buy a baguette")
                .status(TaskStatus.IN_REVIEW)
                .build();

        Task result = this.mapper.toEntity(noOptionalFields);

        // dto fields
        assertThat(result.getName()).isEqualTo("Go buy a baguette");
        assertThat(result.getStatus()).isEqualTo(TaskStatus.IN_REVIEW);

        // optional fields
        assertThat(result.getDescription()).isNull();
        assertThat(result.getDifficulty()).isNull();
        assertThat(result.getTime()).isNull();

        // fields that should not be touched
        assertThat(result.getId()).isNull();
        assertThat(result.getCreatedAt()).isNull();
        assertThat(result.getUpdatedAt()).isNull();
    }
}
