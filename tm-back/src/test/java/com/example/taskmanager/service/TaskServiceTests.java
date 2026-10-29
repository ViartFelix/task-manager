package com.example.taskmanager.service;

import com.example.taskmanager.dto.entity.Task.CreateTaskDto;
import com.example.taskmanager.dto.entity.Task.ReadTaskDto;
import com.example.taskmanager.dto.entity.Task.UpdateTaskDto;
import com.example.taskmanager.entity.Task;
import com.example.taskmanager.enums.TaskStatus;
import com.example.taskmanager.exception.entity.RessourceNotFoundException;
import com.example.taskmanager.mapper.entity.TaskMapper;
import com.example.taskmanager.repository.TaskRepository;
import com.example.taskmanager.support.AppEntityFactory;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.context.ActiveProfiles;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.tuple;
import static org.junit.jupiter.api.Assertions.*;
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

    private static final LocalDateTime EXISTING_CREATED_AT = LocalDateTime.of(2000, 1, 20, 15, 30, 45);

    private final UpdateTaskDto updateRequest =
            new UpdateTaskDto("Eat at Peppino's pizzeria.", "With Vincent.", TaskStatus.TODO);

    /**
     * Stubs the repository with an existing task (ID 1) and a save that returns the given task.
     */
    private void givenAnExistingTask() {
        Task existing = this.factory.taskBuilder()
                .id(1)
                .name("Pet the dog")
                .description(null)
                .updatedAt(null)
                .status(TaskStatus.IN_REVIEW)
                .createdAt(EXISTING_CREATED_AT)
                .build();

        when(this.repository.findById(1)).thenReturn(Optional.of(existing));

        // fake update the task.
        when(this.repository.save(any(Task.class))).thenAnswer(invocation -> invocation.<Task>getArgument(0));
    }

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
                .extracting(
                        ReadTaskDto::getId,
                        ReadTaskDto::getName,
                        ReadTaskDto::getDescription,
                        ReadTaskDto::getStatus
                ).containsExactly(
                        tuple(1, "Task 1", null, TaskStatus.TODO),
                        tuple(2, "Install UI Lib", null, TaskStatus.IN_REVIEW),
                        tuple(3, "Pet the dog", "Go pet the cute bernese mountain dog.", TaskStatus.TODO),
                        tuple(4, "Go take a nap", null, TaskStatus.IN_PROGRESS)
                );

        tasks.forEach(task -> verify(this.mapper).toDto(task));
        verifyNoMoreInteractions(this.mapper);
        verifyNoMoreInteractions(this.repository);
    }

    @Test
    void shouldReturnEmptyListWhenCallingGetAllWithNothingInTheDatabase() {
        when(this.repository.findAll()).thenReturn(List.of());

        List<ReadTaskDto> result = this.service.getAllTasks();

        assertThat(result).isEmpty();
        verifyNoMoreInteractions(this.mapper);
        verifyNoMoreInteractions(this.repository);
    }

    @Test
    void shouldReturnTheGivenTaskWithIdWhenCallingFindTask() {
        Task task = this.factory.taskBuilder()
                .id(1)
                .status(TaskStatus.DONE)
                .name("Go to the museum.")
                .build();

        when(this.repository.findById(1)).thenReturn(Optional.ofNullable(task));

        ReadTaskDto result = this.service.findTask(1);

        assertNotNull(result);
        assertEquals(1, result.getId());
        assertEquals("Go to the museum.", result.getName());
        assertEquals(TaskStatus.DONE, result.getStatus());

        verify(this.mapper).toDto(task);
        verifyNoMoreInteractions(this.mapper);
        verifyNoMoreInteractions(this.repository);
    }

    @Test
    void shouldThrowExceptionWhenTheGivenTaskIsNotFound() {
        when(this.repository.findById(1)).thenReturn(Optional.empty());

        RessourceNotFoundException exception = assertThrows(
                RessourceNotFoundException.class,
                () -> this.service.findTask(1)
        );
        assertEquals("Task with ID 1 not found.", exception.getMessage());

        verifyNoMoreInteractions(this.mapper);
        verifyNoMoreInteractions(this.repository);
    }

    @Test
    void shouldReturnDtoWhenCreatingANewTask() {
        CreateTaskDto request = new CreateTaskDto("Buy bread", "At the bakery", TaskStatus.IN_REVIEW);

        // return a fake persisted task
        when(this.repository.save(any(Task.class)))
                .thenAnswer(invocation -> invocation.<Task>getArgument(0).toBuilder().id(1).build());

        ReadTaskDto result = this.service.createTask(request);

        ArgumentCaptor<Task> captor = ArgumentCaptor.forClass(Task.class);
        verify(this.repository).save(captor.capture());
        Task persisted = captor.getValue();

        assertNull(persisted.getId());
        assertEquals("Buy bread", persisted.getName());
        assertEquals("At the bakery", persisted.getDescription());
        assertEquals(TaskStatus.IN_REVIEW, persisted.getStatus());

        assertEquals(1, result.getId());
        assertEquals("Buy bread", result.getName());
        assertEquals("At the bakery", result.getDescription());
        assertEquals(TaskStatus.IN_REVIEW, persisted.getStatus());

        verify(this.mapper).toEntity(any(CreateTaskDto.class));
        verify(this.mapper).toDto(any(Task.class));

        verifyNoMoreInteractions(this.mapper);
        verifyNoMoreInteractions(this.repository);
    }

    @Test
    void shouldUpdateTaskWhenUpdatingExistingTask() {
        this.givenAnExistingTask();

        this.service.updateTask(1, this.updateRequest);

        ArgumentCaptor<Task> captor = ArgumentCaptor.forClass(Task.class);
        verify(this.repository).save(captor.capture());
        Task persisted = captor.getValue();

        assertEquals(1, persisted.getId());
        assertEquals("Eat at Peppino's pizzeria.", persisted.getName());
        assertEquals("With Vincent.", persisted.getDescription());
        assertEquals(TaskStatus.TODO, persisted.getStatus());
        // untouched created at
        assertEquals(EXISTING_CREATED_AT, persisted.getCreatedAt());

        verify(this.mapper).toDto(any(Task.class));

        verifyNoMoreInteractions(this.mapper);
        verifyNoMoreInteractions(this.repository);
    }

    @Test
    void shouldReturnADtoWithCorrectlyUpdatedInfosWhenUpdatingAnExistingTask() {
        this.givenAnExistingTask();

        ReadTaskDto result = this.service.updateTask(1, this.updateRequest);

        assertEquals(1, result.getId());
        assertEquals("Eat at Peppino's pizzeria.", result.getName());
        assertEquals("With Vincent.", result.getDescription());
        assertEquals(TaskStatus.TODO, result.getStatus());
        // untouched created at
        assertEquals(EXISTING_CREATED_AT, result.getCreatedAt());

        verify(this.repository).save(any(Task.class));
        verify(this.mapper).toDto(any(Task.class));

        verifyNoMoreInteractions(this.mapper);
        verifyNoMoreInteractions(this.repository);
    }

    @Test
    void shouldThrowAnExceptionWhenTryingToUpdateANonExistingTask() {
        when(this.repository.findById(1)).thenReturn(Optional.empty());

        RessourceNotFoundException exception = assertThrows(
                RessourceNotFoundException.class,
                () -> this.service.updateTask(1, this.updateRequest)
        );
        assertEquals("Task with ID 1 not found.", exception.getMessage());

        verify(this.repository, never()).save(any());
        verifyNoMoreInteractions(this.repository);
        verifyNoMoreInteractions(this.mapper);
    }

    @Test
    void shouldThrowAnExceptionWhenTryingToDeleteANonExistingTask() {
        when(this.repository.findById(1)).thenReturn(Optional.empty());

        RessourceNotFoundException exception = assertThrows(
                RessourceNotFoundException.class,
                () -> this.service.deleteTask(1)
        );
        assertEquals("Task with ID 1 not found.", exception.getMessage());

        verify(this.repository, never()).deleteById(anyInt());
        verifyNoMoreInteractions(this.repository);
        verifyNoMoreInteractions(this.mapper);
    }

    @Test
    void shouldDeleteAnExistingTaskWhenDeletingATask() {
        Task task = this.factory.taskBuilder().id(1).build();

        when(this.repository.findById(1)).thenReturn(Optional.of(task));

        this.service.deleteTask(1);

        verify(this.repository).deleteById(1);
        verifyNoMoreInteractions(this.repository);
        verifyNoMoreInteractions(this.mapper);
    }
}
