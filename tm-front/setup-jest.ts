import { setupZoneTestEnv } from 'jest-preset-angular/setup-env/zone';
import * as Const from './src/app/consts.example'

setupZoneTestEnv();

jest.mock('./src/app/consts', (): Record<keyof typeof Const, unknown> => ({
  SERVER_PORT: 8000
}))
