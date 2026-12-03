package com.example.taskmanager.sanity;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Web layer sanity check: only the MVC layer is started (no DB), with a dummy controller.
 * The security filters are disabled: security is not what is checked here (see SecurityConfigTests).
 */
@WebMvcTest(controllers = WebMvcSanityTest.DummyController.class)
@AutoConfigureMockMvc(addFilters = false)
@Import(WebMvcSanityTest.DummyController.class)
@ActiveProfiles("test")
class WebMvcSanityTest {

    record Dummy(@NotBlank String name) {}

    @RestController
    static class DummyController {

        @GetMapping("/dummy/{name}")
        Dummy get(@PathVariable String name) {
            return new Dummy(name);
        }

        @PostMapping("/dummy")
        Dummy create(@Valid @RequestBody Dummy dummy) {
            return dummy;
        }
    }

    @Autowired
    private MockMvc mockMvc;

    @Test
    void getReturnsJson() throws Exception {
        mockMvc.perform(get("/dummy/grobouvier"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("grobouvier"));
    }

    @Test
    void postWithValidBodyReturnsOk() throws Exception {
        mockMvc.perform(post("/dummy")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\": \"grobouvier\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("grobouvier"));
    }

    @Test
    void postWithInvalidBodyReturnsBadRequest() throws Exception {
        mockMvc.perform(post("/dummy")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\": \"\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void unknownRouteReturnsNotFound() throws Exception {
        mockMvc.perform(get("/nope"))
                .andExpect(status().isNotFound());
    }
}
