package com.example.taskmanager.service;

import com.example.taskmanager.dto.entity.User.ReadUserDto;
import com.example.taskmanager.entity.User;
import com.example.taskmanager.exception.entity.RessourceNotFoundException;
import com.example.taskmanager.mapper.entity.UserMapper;
import com.example.taskmanager.repository.UserRepository;
import com.example.taskmanager.support.AppEntityFactory;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;

/**
 * Unit testing of the UserService service (Mockito, no Spring context).
 * @see UserService
 */
@ExtendWith(MockitoExtension.class)
public class UserServiceTests {

    @Mock
    private UserRepository repository;

    @Spy
    private UserMapper mapper;

    @InjectMocks
    private UserService service;

    private final AppEntityFactory factory = new AppEntityFactory();

    // -----------------------------------

    private static UserDetails userDetails(String username) {
        return org.springframework.security.core.userdetails.User.withUsername(username)
                .password("hashed-password")
                .authorities(List.of())
                .build();
    }

    // ----------------------------------- whoAmI

    @Test
    void shouldReturnTheMappedUserMatchingTheUsernameOfTheUserDetails() {
        User user = this.factory.userBuilder()
                .id(64)
                .username("john_user")
                .displayName("John User")
                .build();

        when(this.repository.findByUsername("john_user")).thenReturn(Optional.of(user));

        ReadUserDto result = this.service.whoAmI(userDetails("john_user"));

        assertThat(result.getId()).isEqualTo(64);
        assertThat(result.getUsername()).isEqualTo("john_user");
        assertThat(result.getDisplayName()).isEqualTo("John User");

        verify(this.repository).findByUsername("john_user");
        verify(this.mapper).toDto(user);
        verifyNoMoreInteractions(this.repository, this.mapper);
    }

    @Test
    void shouldThrowRessourceNotFoundExceptionWhenTheUserNoLongerExists() {
        when(this.repository.findByUsername("deleted_user")).thenReturn(Optional.empty());

        RessourceNotFoundException exception = assertThrows(
                RessourceNotFoundException.class,
                () -> this.service.whoAmI(userDetails("deleted_user"))
        );

        assertThat(exception.getMessage()).isEqualTo("This user is unknown.");
        verifyNoInteractions(this.mapper);
    }
}
