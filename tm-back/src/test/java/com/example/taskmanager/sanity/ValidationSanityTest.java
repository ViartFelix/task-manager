package com.example.taskmanager.sanity;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Bean Validation sanity check: no Spring context, just the Hibernate Validator on a dummy record.
 */
class ValidationSanityTest {

    record Dummy(
            @NotBlank String name,
            @Size(max = 5) String code,
            @Email String email
    ) {}

    private static Validator validator;

    @BeforeAll
    static void setUp() {
        validator = Validation.buildDefaultValidatorFactory().getValidator();
    }

    @Test
    void validObjectHasNoViolations() {
        Set<ConstraintViolation<Dummy>> violations = validator.validate(new Dummy("grobouvier", "ABC", "a@b.fr"));

        assertThat(violations).isEmpty();
    }

    @Test
    void invalidObjectHasOneViolationPerField() {
        Set<ConstraintViolation<Dummy>> violations = validator.validate(new Dummy("", "TOO_LONG", "not-an-email"));

        assertThat(violations)
                .extracting(v -> v.getPropertyPath().toString())
                .containsExactlyInAnyOrder("name", "code", "email");
    }
}
