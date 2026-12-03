/** JWT token related configuration */
export interface EnvAuthTokenShape {
  /** Local storage related properties for the JWT token */
  local_storage: {
    /** What string to use when saving/fetching the JWT token inside the local storage */
    key_name: string,
    /** Number of hours until the token is revoked inside the local storage */
    expiration: number
  }
}

/**
 * Shape of the "envrionment.ts" file properties
 */
export interface EnvShape {
  /** Is the app in production ? */
  production: boolean;

  /** API/HTTP related properties */
  api: {
    /** URL of the API root */
    url: string,
  },
  /** Authentication related properties */
  auth: {
    /** JWT token related */
    token: EnvAuthTokenShape
  }
}
