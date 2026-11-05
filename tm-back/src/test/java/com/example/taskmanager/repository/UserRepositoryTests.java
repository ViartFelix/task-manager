package com.example.taskmanager.repository;

import com.example.taskmanager.entity.User;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.test.context.ActiveProfiles;

import static org.junit.jupiter.api.Assertions.assertThrows;

@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@ActiveProfiles("test")
public class UserRepositoryTests {

    @Autowired
    private UserRepository userRepository;

    @Test
    void shouldRejectTwoUsersWithTheSameUsername() {
        String commonUsername = "JohnUser";

        User firstUser = User.builder()
                .username(commonUsername)
                .password("password123")
                .displayName("John User 1")
                .build();

        User secondUser = User.builder()
                .username(commonUsername)
                .password("987654321")
                .displayName("John User 2")
                .build();

        this.userRepository.saveAndFlush(firstUser);

        assertThrows(
                DataIntegrityViolationException.class,
                () -> this.userRepository.saveAndFlush(secondUser)
        );
    }
}
