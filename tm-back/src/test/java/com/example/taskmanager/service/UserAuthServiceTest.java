package com.example.taskmanager.service;

import com.example.taskmanager.entity.User;
import com.example.taskmanager.repository.UserRepository;
import com.example.taskmanager.support.AppEntityFactory;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

/**
 * Unit testing of the UserAuthService service.
 * @see UserAuthService
 */
@ExtendWith(MockitoExtension.class)
public class UserAuthServiceTest {

    @Mock
    private UserRepository repository;

    @InjectMocks
    private UserAuthService service;

    private final AppEntityFactory factory = new AppEntityFactory();

    @Test
    void shouldReturnASpringUserDetailsWhenCallingLoadUserByUsername() {
        User user = this.factory.userBuilder().password("password123").username("john_user").build();

        when(this.repository.findByUsername("john_user")).thenReturn(Optional.of(user));

        UserDetails result = this.service.loadUserByUsername("john_user");

        assertThat(result.getUsername()).isEqualTo("john_user");
        assertThat(result.getPassword()).isEqualTo("password123");
        assertThat(result.getAuthorities()).isEmpty();
        assertThat(result.isEnabled()).isTrue();
        assertThat(result.isAccountNonExpired()).isTrue();
        assertThat(result.isCredentialsNonExpired()).isTrue();
        assertThat(result.isAccountNonLocked()).isTrue();
    }

    @Test
    void shouldThrowAUsernameNotFoundExceptionWhenTheUsernameDoesntExists() {
        when(this.repository.findByUsername("not_found_username")).thenReturn(Optional.empty());

        assertThrows(
                UsernameNotFoundException.class,
                () -> this.service.loadUserByUsername("not_found_username")
        );
    }

    // ----------------------------------- loadUserById

    @Test
    @Disabled("Not implemented yet")
    void shouldReturnASpringUserDetailsWhenCallingLoadUserById() {
    }

    @Test
    @Disabled("Not implemented yet")
    void shouldThrowAUsernameNotFoundExceptionWhenNoUserHasTheGivenId() {
    }
}
