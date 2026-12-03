package com.example.taskmanager.mapper.entity;

import com.example.taskmanager.dto.entity.User.ReadUserDto;
import com.example.taskmanager.entity.User;
import com.example.taskmanager.support.AppEntityFactory;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Unit testing of the UserMapper (plain instance, no mocks needed).
 * @see UserMapper
 */
public class UserMapperTests {

    private final AppEntityFactory factory = new AppEntityFactory();
    private final UserMapper mapper = new UserMapper();

    @Test
    void shouldMapTheIdUsernameAndDisplayNameOfTheUser() {
        User user = this.factory.userBuilder()
                .username("john_username")
                .displayName("John Username!")
                .id(555)
                .build();

        ReadUserDto result = this.mapper.toDto(user);

        assertThat(result.getId()).isEqualTo(555);
        assertThat(result.getUsername()).isEqualTo("john_username");
        assertThat(result.getDisplayName()).isEqualTo("John Username!");
    }

    @Test
    void shouldReturnNullWhenTheUserIsNull() {
        assertThat(this.mapper.toDto(null)).isNull();
    }
}
