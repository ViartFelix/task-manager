package com.example.taskmanager.mapper;

import com.example.taskmanager.dto.auth.AuthResponseDto;
import com.example.taskmanager.dto.auth.UserResponseDto;
import com.example.taskmanager.dto.entity.User.ReadUserDto;
import com.example.taskmanager.entity.User;
import com.example.taskmanager.mapper.entity.UserMapper;
import com.example.taskmanager.support.AppEntityFactory;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Unit testing of the AuthDtoMapper.
 * @see AuthDtoMapper
 */
public class AuthDtoMapperTests {

    private final AppEntityFactory factory = new AppEntityFactory();
    private final UserMapper userMapper = new UserMapper();
    private final AuthDtoMapper mapper = new AuthDtoMapper(this.userMapper);

    // ----------------------------------- toUserRegisterResponse

    @Test
    void shouldMapTheIdUsernameAndDisplayNameOfTheRegisteredUser() {
        User user = this.factory.userBuilder()
                .id(93147)
                .displayName("John user 2")
                .username("john_2_yay")
                .build();

        UserResponseDto result = this.mapper.toUserRegisterResponse(user);

        assertThat(result.getId()).isEqualTo(93147);
        assertThat(result.getUsername()).isEqualTo("john_2_yay");
        assertThat(result.getDisplayName()).isEqualTo("John user 2");
    }

    @Test
    void shouldReturnNullForTheRegisterResponseWhenTheUserIsNull() {
        assertThat(this.mapper.toUserRegisterResponse(null)).isNull();
    }

    // ----------------------------------- toUserAuthResponse

    @Test
    void shouldBuildAnAuthResponseWithTheTokenAndTheUserMappedByTheUserMapper() {
        User user = this.factory.userBuilder()
                .username("i_am_a_plant")
                .displayName("Geranium")
                .id(5423)
                .build();

        AuthResponseDto result = this.mapper.toUserAuthResponse(
                "Qep18iBBJ9TufEf7NbmvVsZDLoOAQ4LD4LRlwxyTZnJzNAn04GgMqbT2bf2Al148",
                user
        );

        assertThat(result.getToken()).isEqualTo("Qep18iBBJ9TufEf7NbmvVsZDLoOAQ4LD4LRlwxyTZnJzNAn04GgMqbT2bf2Al148");
        assertThat(result.getUser().getId()).isEqualTo(5423);
        assertThat(result.getUser().getDisplayName()).isEqualTo("Geranium");
        assertThat(result.getUser().getUsername()).isEqualTo("i_am_a_plant");
    }
}
