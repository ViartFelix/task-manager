import {EnvShape} from "../app/core/env/env-shape";

// DEVELOPMENT environment file.

export const environment: EnvShape = {
  production: false,
  api: {
    url: 'http://localhost:8000'
  },
  auth: {
    token: {
      local_storage: {
        key_name: 'tm_token',
        expiration: 24
      }
    }
  }
};
