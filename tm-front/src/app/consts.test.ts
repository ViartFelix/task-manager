// This file serves as a temporary .env file.
// It serves too as the consts.ts file for the CI.
// ---
export const SERVER_PORT: number = 8000
export const API_URL: string = `http://localhost:${SERVER_PORT}`

export const TOKEN_LOCAL_STORAGE_KEY_NAME: string = 'tm_token'
// Number of hours until the token is revoked. Default = 24
export const TOKEN_LOCAL_STORAGE_EXPIRATION: number = 24
