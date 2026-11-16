package com.example.taskmanager.controller;

import com.example.taskmanager.dto.entity.Task.CreateTaskDto;
import com.example.taskmanager.dto.entity.Task.ReadTaskDto;
import com.example.taskmanager.dto.entity.Task.UpdateTaskDto;
import com.example.taskmanager.enums.TaskStatus;
import com.example.taskmanager.exception.entity.RessourceNotFoundException;
import com.example.taskmanager.service.TaskService;
import com.example.taskmanager.support.ImportAppSecurity;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.context.junit.jupiter.SpringExtension;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.ObjectMapper;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Stream;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(SpringExtension.class)
@WebMvcTest(controllers = TaskController.class)
@ImportAppSecurity
@WithMockUser
@ActiveProfiles("test")
public class TaskControllerTests {
    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private TaskService service;

    private static final LocalDateTime CREATED_AT = LocalDateTime.of(2000, 1, 20, 15, 30, 45);
    private static final LocalDateTime UPDATED_AT = LocalDateTime.of(2005, 8, 14, 9, 45, 18);

    /**
     * Invalid bodies shared by the create and update endpoints (same validation rules).
     */
    static Stream<Arguments> invalidTaskBodies() {
        return Stream.of(
                Arguments.of("missing name", "{\"description\": \"At the bakery\", \"status\": \"TODO\"}"),
                Arguments.of("blank name", "{\"name\": \"   \", \"status\": \"TODO\"}"),
                Arguments.of("name too short", "{\"name\": \"a\", \"status\": \"TODO\"}"),
                Arguments.of("name too long", "{\"name\": \"" + "a".repeat(257) + "\", \"status\": \"TODO\"}"),
                Arguments.of(
                        "description too long",
                        "{\"name\": \"Buy bread\", \"description\": \"" + "a".repeat(2049) + "\", \"status\": \"TODO\"}"
                ),
                Arguments.of("unknown status", "{\"name\": \"Buy bread\", \"status\": \"NOPE\"}"),
                Arguments.of("malformed json", "{\"name\": "),
                Arguments.of("difficulty too small", "{\"name\": \"Buy bread\", \"status\": \"TODO\", \"difficulty\": -17}"),
                Arguments.of("difficulty too high", "{\"name\": \"Buy bread\", \"status\": \"TODO\", \"difficulty\": 9999}"),
                Arguments.of("time too small", "{\"name\": \"Buy bread\", \"status\": \"TODO\", \"time\": -34}"),
                Arguments.of("time too high", "{\"name\": \"Buy bread\", \"status\": \"TODO\", \"time\": 8765}")
        );
    }

    @Test
    void shouldReturnAllTasksAsJsonWhenCallingGetAll() throws Exception {
        List<ReadTaskDto> tasks = List.of(
                // with description but without difficulty and time
                ReadTaskDto.builder()
                        .id(1)
                        .name("Pet the dog")
                        .description("Go pet the cute bernese mountain dog.")
                        .status(TaskStatus.TODO)
                        .difficulty(null)
                        .time(null)
                        .createdAt(CREATED_AT)
                        .updatedAt(null)
                        .build(),

                // without optional fields
                ReadTaskDto.builder()
                        .id(2)
                        .name("Go take a nap")
                        .description(null)
                        .status(TaskStatus.IN_PROGRESS)
                        .difficulty(null)
                        .time(null)
                        .createdAt(CREATED_AT)
                        .updatedAt(null)
                        .build(),

                // with all fields (including optionals)
                ReadTaskDto.builder()
                        .id(3)
                        .name("Pet the cat")
                        .description("The cute maine coon")
                        .status(TaskStatus.IN_REVIEW)
                        .difficulty(12)
                        .time(3)
                        .createdAt(CREATED_AT)
                        .updatedAt(UPDATED_AT)
                        .build()
        );

        when(this.service.getAllTasks()).thenReturn(tasks);

        this.mockMvc.perform(get("/task"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.length()").value(3))

                .andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[0].name").value("Pet the dog"))
                .andExpect(jsonPath("$[0].description").value("Go pet the cute bernese mountain dog."))
                .andExpect(jsonPath("$[0].status").value("TODO"))
                .andExpect(jsonPath("$[0].createdAt").value("2000-01-20T15:30:45"))
                .andExpect(jsonPath("$[0].updatedAt").isEmpty())
                .andExpect(jsonPath("$[0].difficulty").isEmpty())
                .andExpect(jsonPath("$[0].time").isEmpty())

                .andExpect(jsonPath("$[1].id").value(2))
                .andExpect(jsonPath("$[1].name").value("Go take a nap"))
                .andExpect(jsonPath("$[1].description").isEmpty())
                .andExpect(jsonPath("$[1].status").value("IN_PROGRESS"))
                .andExpect(jsonPath("$[1].createdAt").value("2000-01-20T15:30:45"))
                .andExpect(jsonPath("$[1].updatedAt").isEmpty())
                .andExpect(jsonPath("$[1].difficulty").isEmpty())
                .andExpect(jsonPath("$[1].time").isEmpty())

                .andExpect(jsonPath("$[2].id").value(3))
                .andExpect(jsonPath("$[2].name").value("Pet the cat"))
                .andExpect(jsonPath("$[2].description").value("The cute maine coon"))
                .andExpect(jsonPath("$[2].status").value("IN_REVIEW"))
                .andExpect(jsonPath("$[2].createdAt").value("2000-01-20T15:30:45"))
                .andExpect(jsonPath("$[2].updatedAt").value("2005-08-14T09:45:18"))
                .andExpect(jsonPath("$[2].difficulty").value(12))
                .andExpect(jsonPath("$[2].time").value(3))
        ;

        verify(this.service).getAllTasks();
        verifyNoMoreInteractions(this.service);
    }

    @Test
    void shouldReturnAnEmptyArrayWhenCallingGetAllWithNoTask() throws Exception {
        when(this.service.getAllTasks()).thenReturn(List.of());

        this.mockMvc.perform(get("/task"))
                .andExpect(status().isOk())
                .andExpect(content().json("[]"));
    }

    @Test
    void shouldReturnTheGivenTaskWhenCallingGetOneTask() throws Exception {
        ReadTaskDto dto = ReadTaskDto.builder()
                .id(1)
                .name("Eat at peppino's pizzeria.")
                .description("With Vincent.")
                .status(TaskStatus.DONE)
                .createdAt(CREATED_AT)
                .updatedAt(null)
                .difficulty(12)
                .time(null)
                .build();

        when(this.service.findTask(1)).thenReturn(dto);

        this.mockMvc.perform(get("/task/1"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.name").value("Eat at peppino's pizzeria."))
                .andExpect(jsonPath("$.description").value("With Vincent."))
                .andExpect(jsonPath("$.status").value("DONE"))
                .andExpect(jsonPath("$.difficulty").value(12))
                .andExpect(jsonPath("$.time").isEmpty())
                .andExpect(jsonPath("$.createdAt").value("2000-01-20T15:30:45"))
                .andExpect(jsonPath("$.updatedAt").isEmpty());

        verify(this.service).findTask(1);
        verifyNoMoreInteractions(this.service);
    }

    @ParameterizedTest
    @ValueSource(ints = {0, -1, 999, Integer.MAX_VALUE, Integer.MIN_VALUE, Integer.MAX_VALUE + 1, Integer.MIN_VALUE - 1})
    void shouldReturnNotFoundWhenTheGivenTaskIdDoesNotExistWhenCallingGetOneTask(int id) throws Exception {
        when(this.service.findTask(anyInt()))
                .thenThrow(new RessourceNotFoundException("Not found !"));

        this.mockMvc.perform(get("/task/" + id))
                .andExpect(status().isNotFound())
                .andExpect(status().reason("The task with ID " + id + " does not exist."));

        verify(this.service).findTask(id);
        verifyNoMoreInteractions(this.service);
    }

    @Test
    void shouldReturnCreatedTaskWhenCreatingAValidTask() throws Exception {
        CreateTaskDto request = CreateTaskDto.builder()
                .name("Buy bread")
                .description("At the bakery")
                .status(TaskStatus.IN_REVIEW)
                .time(11)
                .difficulty(2)
                .build();

        ReadTaskDto created = ReadTaskDto.builder()
                .id(1)
                .name("Buy bread")
                .description("At the bakery")
                .status(TaskStatus.IN_REVIEW)
                .time(11)
                .difficulty(2)
                .createdAt(CREATED_AT)
                .updatedAt(null)
                .build();

        when(this.service.createTask(request)).thenReturn(created);

        this.mockMvc.perform(post("/task")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(this.objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.name").value("Buy bread"))
                .andExpect(jsonPath("$.description").value("At the bakery"))
                .andExpect(jsonPath("$.status").value("IN_REVIEW"))
                .andExpect(jsonPath("$.difficulty").value(2))
                .andExpect(jsonPath("$.time").value(11))
                .andExpect(jsonPath("$.createdAt").value("2000-01-20T15:30:45"))
                .andExpect(jsonPath("$.updatedAt").isEmpty());

        verify(this.service).createTask(request);
        verifyNoMoreInteractions(this.service);
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("invalidTaskBodies")
    void shouldReturnBadRequestWhenCreatingAnInvalidTask(String caseName, String body) throws Exception {
        this.mockMvc.perform(post("/task")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(this.service);
    }

    @Test
    void shouldReturnUpdatedTaskWhenUpdatingAnExistingTask() throws Exception {
        UpdateTaskDto request = UpdateTaskDto.builder()
                .name("Eat at Peppino's pizzeria.")
                .description("With Vincent.")
                .status(TaskStatus.TODO)
                .difficulty(9)
                .time(10)
                .build();

        ReadTaskDto updated = ReadTaskDto.builder()
                .id(1)
                .name("Eat at Peppino's pizzeria.")
                .description("With Vincent.")
                .status(TaskStatus.TODO)
                .difficulty(3)
                .time(5)
                .createdAt(CREATED_AT)
                .updatedAt(UPDATED_AT)
                .build();

        when(this.service.updateTask(1, request)).thenReturn(updated);

        this.mockMvc.perform(put("/task/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(this.objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.name").value("Eat at Peppino's pizzeria."))
                .andExpect(jsonPath("$.description").value("With Vincent."))
                .andExpect(jsonPath("$.status").value("TODO"))
                .andExpect(jsonPath("$.difficulty").value(3))
                .andExpect(jsonPath("$.time").value(5))
                .andExpect(jsonPath("$.createdAt").value("2000-01-20T15:30:45"))
                .andExpect(jsonPath("$.updatedAt").value("2005-08-14T09:45:18"));

        verify(this.service).updateTask(1, request);
        verifyNoMoreInteractions(this.service);
    }

    @Test
    void shouldCleanOptionalFieldsWhenUpdatingAnExistingTask() throws Exception {
        UpdateTaskDto request = UpdateTaskDto.builder()
                .name("Eat at Peppino's pizzeria.")
                .description(null)
                .status(TaskStatus.TODO)
                .difficulty(null)
                .time(null)
                .build();

        ReadTaskDto updated = ReadTaskDto.builder()
                .id(1)
                .name("Eat at Peppino's pizzeria.")
                .description(null)
                .status(TaskStatus.TODO)
                .difficulty(null)
                .time(null)
                .createdAt(CREATED_AT)
                .updatedAt(UPDATED_AT)
                .build();

        when(this.service.updateTask(1, request)).thenReturn(updated);

        this.mockMvc.perform(put("/task/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(this.objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.name").value("Eat at Peppino's pizzeria."))
                .andExpect(jsonPath("$.description").isEmpty())
                .andExpect(jsonPath("$.status").value("TODO"))
                .andExpect(jsonPath("$.difficulty").isEmpty())
                .andExpect(jsonPath("$.time").isEmpty())
                .andExpect(jsonPath("$.createdAt").value("2000-01-20T15:30:45"))
                .andExpect(jsonPath("$.updatedAt").value("2005-08-14T09:45:18"));

        verify(this.service).updateTask(1, request);
        verifyNoMoreInteractions(this.service);
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("invalidTaskBodies")
    void shouldReturnBadRequestWhenUpdatingWithAnInvalidTask(String caseName, String body) throws Exception {
        this.mockMvc.perform(put("/task/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(this.service);
    }

    @Test
    void shouldReturnNotFoundWhenUpdatingANonExistingTask() throws Exception {
        UpdateTaskDto request = UpdateTaskDto.builder()
                .name("Eat at Peppino's pizzeria.")
                .description("With Vincent.")
                .status(TaskStatus.TODO)
                .difficulty(8)
                .time(12)
                .build();

        when(this.service.updateTask(999, request))
                .thenThrow(new RessourceNotFoundException("Task with ID 999 not found."));

        this.mockMvc.perform(put("/task/999")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(this.objectMapper.writeValueAsString(request)))
                .andExpect(status().isNotFound());
    }

    @Test
    void shouldReturnNoContentWhenDeletingAnExistingTask() throws Exception {
        this.mockMvc.perform(delete("/task/1"))
                .andExpect(status().isNoContent())
                .andExpect(content().string(""));

        verify(this.service).deleteTask(1);
        verifyNoMoreInteractions(this.service);
    }

    @Test
    void shouldReturnNotFoundWhenDeletingANonExistingTask() throws Exception {
        doThrow(new RessourceNotFoundException("Task with ID 999 not found."))
                .when(this.service).deleteTask(999);

        this.mockMvc.perform(delete("/task/999"))
                .andExpect(status().isNotFound());
    }
}
