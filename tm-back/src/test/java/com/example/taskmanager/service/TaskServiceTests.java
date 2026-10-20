package com.example.taskmanager.service;

import com.example.taskmanager.dto.entity.Task.ReadTaskDto;
import com.example.taskmanager.entity.Task;
import com.example.taskmanager.enums.TaskStatus;
import com.example.taskmanager.mapper.entity.TaskMapper;
import com.example.taskmanager.repository.TaskRepository;
import com.example.taskmanager.support.AppEntityFactory;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.tuple;
import static org.mockito.Mockito.*;

/**
 * Unit testing of the TaskService service.
 */
@ActiveProfiles("test")
@ExtendWith(MockitoExtension.class)
public class TaskServiceTests {

    @Mock
    private TaskRepository repository;

    @Spy
    private TaskMapper mapper;

    @InjectMocks
    private TaskService service;

    private final AppEntityFactory factory = new AppEntityFactory();

    @Test
    void shouldReturnAllItemsWhenCallingGetAll() {
        List<Task> tasks = List.of(
                factory.taskBuilder().id(1).name("Task 1").build(),
                factory.taskBuilder().id(2).name("Install UI Lib").status(TaskStatus.IN_REVIEW).build(),
                factory.taskBuilder()
                        .id(3)
                        .name("Pet the dog")
                        .description("Go pet the cute bernese mountain dog.")
                        .build(),
                factory.taskBuilder().id(4).name("Go take a nap").status(TaskStatus.IN_PROGRESS).build()
        );

        when(this.repository.findAll()).thenReturn(tasks);

        List<ReadTaskDto> result = this.service.getAllTasks();

        assertThat(result)
                .extracting(ReadTaskDto::getId, ReadTaskDto::getName, ReadTaskDto::getDescription, ReadTaskDto::getStatus)
                .containsExactly(
                        tuple(1, "Task 1", null, TaskStatus.TODO),
                        tuple(2, "Install UI Lib", null, TaskStatus.IN_REVIEW),
                        tuple(3, "Pet the dog", "Go pet the cute bernese mountain dog.", TaskStatus.TODO),
                        tuple(4, "Go take a nap", null, TaskStatus.IN_PROGRESS)
                );

        tasks.forEach(task -> verify(this.mapper).toDto(task));
        verifyNoMoreInteractions(this.mapper);
    }

    @Test
    void shouldReturnEmptyListWhenCallingGetAllWithNothingInTheDatabase() {
        when(this.repository.findAll()).thenReturn(List.of());

        List<ReadTaskDto> result = this.service.getAllTasks();

        assertThat(result).isEmpty();
        verifyNoMoreInteractions(this.mapper);
    }


}
