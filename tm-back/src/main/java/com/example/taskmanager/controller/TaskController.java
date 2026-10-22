package com.example.taskmanager.controller;

import com.example.taskmanager.dto.entity.Task.CreateTaskDto;
import com.example.taskmanager.dto.entity.Task.ReadTaskDto;
import com.example.taskmanager.dto.entity.Task.UpdateTaskDto;
import com.example.taskmanager.exception.entity.RessourceNotFoundException;
import com.example.taskmanager.service.TaskService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping(value = "/task", produces = "application/json")
@RequiredArgsConstructor
public class TaskController {
    private final TaskService taskService;

    @GetMapping
    public ResponseEntity<List<ReadTaskDto>> getAllTasks() {
        List<ReadTaskDto> allTasks = this.taskService.getAllTasks();

        return ResponseEntity.status(HttpStatus.OK).body(allTasks);
    }

    @GetMapping(value = "/{id}")
    public ResponseEntity<ReadTaskDto> getOneTask(@PathVariable Long id) throws RessourceNotFoundException {
        try {
            ReadTaskDto task = this.taskService.findTask(id.intValue());

            return ResponseEntity.status(HttpStatus.OK).body(task);
        } catch (RessourceNotFoundException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "The task with ID " + id + " does not exist.");
        }
    }

    @PostMapping
    public ResponseEntity<ReadTaskDto> createOneTask(@Valid @RequestBody CreateTaskDto request) {
        ReadTaskDto created = this.taskService.createTask(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping(value = "/{id}")
    public ResponseEntity<ReadTaskDto> updateOneTask(
            @Valid @RequestBody UpdateTaskDto request,
            @PathVariable Long id
    ) throws RessourceNotFoundException {
        try {
            ReadTaskDto updated = this.taskService.updateTask(id.intValue(), request);

            return ResponseEntity.status(HttpStatus.OK).body(updated);
        } catch (RessourceNotFoundException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "The task with ID " + id + " does not exist.");
        }
    }

    @DeleteMapping(value = "/{id}")
    public ResponseEntity<Void> deleteOneTask(@PathVariable Long id) throws RessourceNotFoundException {
        try {
            this.taskService.deleteTask(id.intValue());

            return ResponseEntity.noContent().build();
        } catch (RessourceNotFoundException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "The task with ID " + id + " does not exist.");
        }
    }
}
