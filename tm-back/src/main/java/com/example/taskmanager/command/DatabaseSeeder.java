package com.example.taskmanager.command;

import com.example.taskmanager.entity.Task;
import com.example.taskmanager.enums.TaskStatus;
import com.example.taskmanager.repository.TaskRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import net.datafaker.Faker;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
@Profile({ "dev" })
@RequiredArgsConstructor
@Slf4j
public class DatabaseSeeder implements CommandLineRunner {

    private final TaskRepository taskRepository;

    @Override
    public void run(String... args) throws Exception {
        if( this.taskRepository.count() > 0 ) {
            return;
        }

        Faker faker = new Faker();

        this.taskRepository.saveAll(this.createManyTasks(10, faker));

        log.info("Seeded {} task(s) in the DB", this.taskRepository.count());
    }

    private List<Task> createManyTasks(int count, Faker faker) {
        ArrayList<Task> allTasks = new ArrayList<>();

        for (int i = 1; i <= count; i++) {
            Task task = new Task();
            task.setName(faker.lorem().sentence());
            task.setStatus(faker.random().nextEnum(TaskStatus.class));

            if( faker.bool().bool() ) {
                List<String> sentences = faker.lorem().sentences(faker.number().numberBetween(1, 5));

                task.setDescription(String.join("", sentences));
            }

            allTasks.add(task);
        }

        return allTasks.stream().toList();
    }
}
