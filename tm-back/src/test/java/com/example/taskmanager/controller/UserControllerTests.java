package com.example.taskmanager.controller;

import com.example.taskmanager.dto.entity.User.ReadUserDto;
import com.example.taskmanager.exception.entity.RessourceNotFoundException;
import com.example.taskmanager.service.UserService;
import com.example.taskmanager.support.ImportAppSecurity;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Web layer testing of the UserController (@WebMvcTest, UserService mocked, @WithMockUser).
 * @see UserController
 */
@WebMvcTest(controllers = UserController.class)
@ImportAppSecurity
@WithMockUser(username = "john_user")
@ActiveProfiles("test")
public class UserControllerTests {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private UserService service;

    // ----------------------------------- GET /user/whoami

    @Test
    void shouldReturn200AndTheCurrentUser() throws Exception {
        ReadUserDto current = ReadUserDto.builder()
                .id(31)
                .username("john_user")
                .displayName("John User")
                .build();

        when(this.service.whoAmI(any(UserDetails.class))).thenReturn(current);

        this.mockMvc.perform(get("/user/whoami"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.id").value(31))
                .andExpect(jsonPath("$.username").value("john_user"))
                .andExpect(jsonPath("$.displayName").value("John User"))
                .andExpect(jsonPath("$.password").doesNotExist());
    }

    @Test
    void shouldPassTheAuthenticatedUserDetailsToTheService() throws Exception {
        when(this.service.whoAmI(any(UserDetails.class))).thenReturn(ReadUserDto.builder().build());

        this.mockMvc.perform(get("/user/whoami"))
                .andExpect(status().isOk());

        ArgumentCaptor<UserDetails> captor = ArgumentCaptor.forClass(UserDetails.class);
        verify(this.service).whoAmI(captor.capture());
        verifyNoMoreInteractions(this.service);

        // the principal set by @WithMockUser, injected through @AuthenticationPrincipal.
        assertThat(captor.getValue()).isNotNull();
        assertThat(captor.getValue().getUsername()).isEqualTo("john_user");
    }

    @Test
    void shouldReturn404WhenTheCurrentUserNoLongerExists() throws Exception {
        when(this.service.whoAmI(any(UserDetails.class)))
                .thenThrow(new RessourceNotFoundException("This user is unknown."));

        this.mockMvc.perform(get("/user/whoami"))
                .andExpect(status().isNotFound())
                .andExpect(status().reason("This user is unknown."));
    }
}
