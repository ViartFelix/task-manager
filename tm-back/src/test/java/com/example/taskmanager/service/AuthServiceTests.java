package com.example.taskmanager.service;

import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;

/**
 * Unit testing of the AuthService service (Mockito, no Spring context).
 * @see AuthService
 */
@Disabled("Not implemented yet")
public class AuthServiceTests {

    // ----------------------------------- normaliseUsername

    @Test
    void shouldTrimAndLowerCaseTheUsername() {
    }

    // ----------------------------------- registerUser

    @Test
    void shouldSaveTheUserWithTheNormalisedUsername() {
    }

    @Test
    void shouldHashThePasswordBeforeSavingTheUser() {
    }

    @Test
    void shouldSaveTheDisplayNameGivenInTheRequest() {
    }

    @Test
    void shouldReturnTheMappedRegisteredUser() {
    }

    @Test
    void shouldThrowUserAlreadyExistsExceptionAndNotSaveWhenTheUsernameIsAlreadyTaken() {
    }

    @Test
    void shouldThrowUserAlreadyExistsExceptionWhenTheDatabaseRejectsADuplicateUsername() {
    }

    // ----------------------------------- loginUser

    @Test
    void shouldAuthenticateWithTheNormalisedUsernameAndTheRawPassword() {
    }

    @Test
    void shouldGenerateTheTokenForTheIdOfTheLoggedInUser() {
    }

    @Test
    void shouldReturnTheTokenAndTheLoggedInUser() {
    }

    @Test
    void shouldPropagateTheAuthenticationExceptionAndNotGenerateATokenWhenTheCredentialsAreInvalid() {
    }

    @Test
    void shouldThrowBadCredentialsExceptionWhenTheUserCannotBeFoundAfterAuthentication() {
    }
}
