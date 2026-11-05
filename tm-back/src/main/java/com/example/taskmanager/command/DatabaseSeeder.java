package com.example.taskmanager.command;

import com.example.taskmanager.configuration.security.SecurityConfig;
import com.example.taskmanager.configuration.seeder.SeederProperties;
import com.example.taskmanager.entity.Task;
import com.example.taskmanager.entity.User;
import com.example.taskmanager.enums.TaskStatus;
import com.example.taskmanager.repository.TaskRepository;
import com.example.taskmanager.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import net.datafaker.Faker;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

import static com.example.taskmanager.service.TaskService.*;

@Component
@Profile({ "dev" })
@RequiredArgsConstructor
@Slf4j
@EnableConfigurationProperties(SeederProperties.class)
public class DatabaseSeeder implements CommandLineRunner {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    private final SecurityConfig security;

    private final SeederProperties configuration;

    @Override
    public void run(String... args) throws Exception {
        Faker faker = new Faker();

        if( this.taskRepository.count() == 0 ) {
            this.taskRepository.saveAll(this.createManyTasks(this.configuration.task().count(), faker));
            log.info("Seeded {} task(s) in the DB", this.taskRepository.count());
        }

        if( this.userRepository.count() == 0 ) {
            this.userRepository.saveAll(this.createManyUsers(this.configuration.user().count(), faker));
            log.info("Seeded {} user(s) in the DB", this.userRepository.count());
        }
    }

    private List<Task> createManyTasks(int count, Faker faker) {
        ArrayList<Task> allTasks = new ArrayList<>();

        for (int i = 1; i <= count; i++) {
            Task.TaskBuilder builder = new Task().toBuilder();
            builder.name(faker.lorem().sentence());
            builder.status(faker.random().nextEnum(TaskStatus.class));

            if( faker.bool().bool() ) {
                List<String> sentences = faker.lorem().sentences(faker.number().numberBetween(1, 5));

                builder.description(String.join("", sentences));
            }

            if( faker.bool().bool() ) {
                builder.difficulty(
                        faker.random().nextInt(MIN_TASK_DIFFICULTY, MAX_TASK_DIFFICULTY)
                );
            }

            if( faker.bool().bool() ) {
                builder.time(
                        faker.random().nextInt(MIN_TASK_TIME_ESTIMATE, MAX_TASK_TIME_ESTIMATE)
                );
            }

            allTasks.add(builder.build());
        }

        return allTasks.stream().toList();
    }

    private List<User> createManyUsers(int count, Faker faker) {
        ArrayList<User> allUsers = new ArrayList<>();

        for (int i = 1; i <= count; i++) {
            User.UserBuilder builder = User.builder();

            builder.username(faker.credentials().username() + i);
            builder.displayName(faker.eldenRing().npc());
            builder.password(
                    this.security.passwordEncoder().encode(this.configuration.user().password())
            );

            allUsers.add(builder.build());
        }

        return allUsers;
    }
}
