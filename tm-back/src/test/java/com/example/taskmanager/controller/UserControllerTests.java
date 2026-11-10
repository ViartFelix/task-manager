package com.example.taskmanager.controller;

import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;

/**
 * Web layer testing of the UserController (@WebMvcTest, UserService mocked, @WithMockUser).
 * @see UserController
 */
@Disabled("Not implemented yet")
public class UserControllerTests {

    // ----------------------------------- GET /user/whoami

    @Test
    void shouldReturn200AndTheCurrentUser() {
    }

    @Test
    void shouldPassTheAuthenticatedUserDetailsToTheService() {
    }

    @Test
    void shouldReturn404WhenTheCurrentUserNoLongerExists() {
    }
}
