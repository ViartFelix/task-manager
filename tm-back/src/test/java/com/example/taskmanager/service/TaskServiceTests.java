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

    private final UpdateTaskDto.UpdateTaskDtoBuilder updateRequest = UpdateTaskDto.builder()
            .name("Eat at Peppino's pizzeria.")
            .description("With Vincent.")
            .status(TaskStatus.TODO)
            .difficulty(5)
            .time(3);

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
                factory.taskBuilder().id(4).name("Go take a nap").status(TaskStatus.IN_PROGRESS).build(),
                factory.taskBuilder().id(5).name("Pet the cat").status(TaskStatus.DONE).difficulty(8).build(),
                factory.taskBuilder().id(6).name("Go do the groceries").time(3).build(),
                factory.taskBuilder()
                        .id(7)
                        .name("Resolve the rubik's cube")
                        .status(TaskStatus.TODO)
                        .difficulty(12)
                        .time(8)
                        .build()
        );

        when(this.repository.findAll()).thenReturn(tasks);

        List<ReadTaskDto> result = this.service.getAllTasks();

        assertThat(result)
                .extracting(
                        ReadTaskDto::getId,
                        ReadTaskDto::getName,
                        ReadTaskDto::getDescription,
                        ReadTaskDto::getStatus,
                        ReadTaskDto::getDifficulty,
                        ReadTaskDto::getTime
                ).containsExactly(
                        tuple(1, "Task 1", null, TaskStatus.TODO, null, null),
                        tuple(2, "Install UI Lib", null, TaskStatus.IN_REVIEW, null, null),
                        tuple(3, "Pet the dog", "Go pet the cute bernese mountain dog.", TaskStatus.TODO, null, null),
                        tuple(4, "Go take a nap", null, TaskStatus.IN_PROGRESS, null, null),
                        tuple(5, "Pet the cat", null, TaskStatus.DONE, 8, null),
                        tuple(6, "Go do the groceries", null, TaskStatus.TODO, null, 3),
                        tuple(7, "Resolve the rubik's cube", null, TaskStatus.TODO, 12, 8)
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
                .difficulty(8)
                .build();

        when(this.repository.findById(1)).thenReturn(Optional.ofNullable(task));

        ReadTaskDto result = this.service.findTask(1);

        assertNotNull(result);
        assertEquals(1, result.getId());
        assertEquals("Go to the museum.", result.getName());
        assertEquals(TaskStatus.DONE, result.getStatus());
        assertEquals(8, result.getDifficulty());
        assertNull(result.getTime());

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
        CreateTaskDto request = CreateTaskDto.builder()
                .name("Buy bread")
                .description("At the bakery")
                .status(TaskStatus.IN_REVIEW)
                .time(1)
                .build();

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
        assertEquals(1, persisted.getTime());
        assertNull(persisted.getDifficulty());

        assertEquals(1, result.getId());
        assertEquals("Buy bread", result.getName());
        assertEquals("At the bakery", result.getDescription());
        assertEquals(TaskStatus.IN_REVIEW, persisted.getStatus());
        assertEquals(1, result.getTime());
        assertNull(result.getDifficulty());

        verify(this.mapper).toEntity(any(CreateTaskDto.class));
        verify(this.mapper).toDto(any(Task.class));

        verifyNoMoreInteractions(this.mapper);
        verifyNoMoreInteractions(this.repository);
    }

    @Test
    void shouldUpdateTaskWhenUpdatingExistingTask() {
        this.givenAnExistingTask();

        this.service.updateTask(1, this.updateRequest.build());

        ArgumentCaptor<Task> captor = ArgumentCaptor.forClass(Task.class);
        verify(this.repository).save(captor.capture());
        Task persisted = captor.getValue();

        assertEquals(1, persisted.getId());
        assertEquals("Eat at Peppino's pizzeria.", persisted.getName());
        assertEquals("With Vincent.", persisted.getDescription());
        assertEquals(TaskStatus.TODO, persisted.getStatus());
        // untouched created at
        assertEquals(EXISTING_CREATED_AT, persisted.getCreatedAt());
        assertEquals(5, persisted.getDifficulty());
        assertEquals(3, persisted.getTime());

        verify(this.mapper).toDto(any(Task.class));

        verifyNoMoreInteractions(this.mapper);
        verifyNoMoreInteractions(this.repository);
    }

    @Test
    void shouldReturnADtoWithCorrectlyUpdatedInfosWhenUpdatingAnExistingTask() {
        this.givenAnExistingTask();

        ReadTaskDto result = this.service.updateTask(1, this.updateRequest.build());

        assertEquals(1, result.getId());
        assertEquals("Eat at Peppino's pizzeria.", result.getName());
        assertEquals("With Vincent.", result.getDescription());
        assertEquals(TaskStatus.TODO, result.getStatus());
        // untouched created at
        assertEquals(EXISTING_CREATED_AT, result.getCreatedAt());
        assertEquals(5, result.getDifficulty());
        assertEquals(3, result.getTime());

        verify(this.repository).save(any(Task.class));
        verify(this.mapper).toDto(any(Task.class));

        verifyNoMoreInteractions(this.mapper);
        verifyNoMoreInteractions(this.repository);
    }

    @Test
    void shouldClearOptionalFieldsWhenUpdatingWithNullValues() {
        Task before = factory.taskBuilder().description("With Vincent.").difficulty(11).time(8).build();

        when(this.repository.findById(1)).thenReturn(Optional.of(before));
        // fake update the task.
        when(this.repository.save(any(Task.class))).thenAnswer(invocation -> invocation.<Task>getArgument(0));

        UpdateTaskDto payload = this.updateRequest
                .description(null)
                .difficulty(null)
                .time(null)
                .build();

        ReadTaskDto result = this.service.updateTask(1, payload);

        assertNull(result.getDescription());
        assertNull(result.getDifficulty());
        assertNull(result.getTime());

        verify(this.mapper).toDto(any(Task.class));

        verifyNoMoreInteractions(this.mapper);
        verifyNoMoreInteractions(this.repository);
    }

    @Test
    void shouldThrowAnExceptionWhenTryingToUpdateANonExistingTask() {
        when(this.repository.findById(1)).thenReturn(Optional.empty());

        RessourceNotFoundException exception = assertThrows(
                RessourceNotFoundException.class,
                () -> this.service.updateTask(1, this.updateRequest.build())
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
