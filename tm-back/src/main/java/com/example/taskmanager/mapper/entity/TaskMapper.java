package com.example.taskmanager.mapper.entity;

import com.example.taskmanager.dto.entity.Task.CreateTaskDto;
import com.example.taskmanager.dto.entity.Task.ReadTaskDto;
import com.example.taskmanager.entity.Task;
import org.springframework.stereotype.Component;

@Component
public class TaskMapper {
    public ReadTaskDto toDto(Task task) {
        if( null == task ) {
            return null;
        }

        return new ReadTaskDto(
                task.getId(),
                task.getName(),
                task.getDescription(),
                task.getStatus(),
                task.getDifficulty(),
                task.getTime(),
                task.getCreatedAt(),
                task.getUpdatedAt()
        );
    }

    public Task toEntity(CreateTaskDto request) {
        if( null == request ) {
            return null;
        }

        Task task = new Task();

        task.setName(request.getName());
        task.setDescription(request.getDescription());
        task.setStatus(request.getStatus());
        task.setDifficulty(request.getDifficulty());
        task.setTime(request.getTime());

        return task;
    }
}
