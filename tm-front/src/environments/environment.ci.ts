import {EnvShape} from "../app/core/env/env-shape";

// This file should NOT be replaced by the "fileReplacements", because it is this file
// that is used for the "environments.ts" in the CI.

export const environment: EnvShape = {
  production: false,
  api: {
    url: 'http://localhost'
  },
  auth: {
    token: {
      local_storage: {
        key_name: 'tm_token',
        expiration: 24
      }
    }
  }
}
