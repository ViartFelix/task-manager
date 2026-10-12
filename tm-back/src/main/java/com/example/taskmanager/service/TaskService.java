package com.example.taskmanager.service;

import com.example.taskmanager.entity.Task;
import com.example.taskmanager.repository.TaskRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class TaskService {
    private final TaskRepository repository;

    public TaskService(TaskRepository repository) {
        this.repository = repository;
    }

    public List<Task> getAllTasks() {
        return this.repository.findAll();
    }

    public Optional<Task> findTask(int id) {
        return this.repository.findById(id);
    }

    public Optional<Task> findTask(Integer id) {
        return this.findTask(id.intValue());
    }

    /**
     * Serves as both update and insert.
     */
    public void saveTask(Task task) {
        this.repository.save(task);
    }
}
