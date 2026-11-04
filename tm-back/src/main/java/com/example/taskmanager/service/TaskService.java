package com.example.taskmanager.service;

import com.example.taskmanager.dto.entity.Task.CreateTaskDto;
import com.example.taskmanager.dto.entity.Task.ReadTaskDto;
import com.example.taskmanager.dto.entity.Task.UpdateTaskDto;
import com.example.taskmanager.entity.Task;
import com.example.taskmanager.exception.entity.RessourceNotFoundException;
import com.example.taskmanager.mapper.entity.TaskMapper;
import com.example.taskmanager.repository.TaskRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TaskService {

    private final TaskRepository repository;
    private final TaskMapper taskMapper;

    public static final int MIN_TASK_DIFFICULTY = 1;
    public static final int MAX_TASK_DIFFICULTY = 13;

    public static final int MIN_TASK_TIME_ESTIMATE = 1;
    public static final int MAX_TASK_TIME_ESTIMATE = 13;

    public List<ReadTaskDto> getAllTasks() {
        return this.repository
                .findAll()
                .stream()
                .map(this.taskMapper::toDto)
                .toList();
    }

    public ReadTaskDto findTask(int id) throws RessourceNotFoundException {
        Task foundTask = this.repository.findById(id)
                .orElseThrow(() -> new RessourceNotFoundException("Task with ID " + id + " not found."));

        return this.taskMapper.toDto(foundTask);
    }

    @Transactional
    public ReadTaskDto createTask(CreateTaskDto request) {
        Task task = this.taskMapper.toEntity(request);

        return this.taskMapper.toDto(this.repository.save(task));
    }

    @Transactional
    public ReadTaskDto updateTask(int id, UpdateTaskDto request) throws RessourceNotFoundException {
        Task task = this.repository
                .findById(id)
                .orElseThrow(() -> new RessourceNotFoundException("Task with ID " + id + " not found."));

        task.setName(request.getName());
        task.setDescription(request.getDescription());
        task.setStatus(request.getStatus());
        task.setDifficulty(request.getDifficulty());
        task.setTime(request.getTime());

        return this.taskMapper.toDto(this.repository.save(task));
    }

    @Transactional
    public void deleteTask(int id) throws RessourceNotFoundException {
        if(this.repository.findById(id).isEmpty()) {
            throw new RessourceNotFoundException("Task with ID " + id + " not found.");
        }

        this.repository.deleteById(id);
    }
}
