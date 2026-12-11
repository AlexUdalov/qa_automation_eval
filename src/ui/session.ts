import type { BrowserContextOptions } from '@playwright/test';
import { env } from '../env';
import type { Credentials } from './data/users';

type StorageState = Exclude<BrowserContextOptions['storageState'], string | undefined>;

/**
 * Storage state of an already signed-in user, built without going through the login form.
 *
 * SauceDemo keeps the session in a single `session-username` cookie. Login itself is covered
 * by Req01, so tests that only need *some* user skip it. The standard user still signs in
 * through the UI once per run in `auth.setup.ts`.
 */
export const signedInAs = ({ username }: Credentials): StorageState => ({
  cookies: [
    {
      name: 'session-username',
      value: username,
      domain: new URL(env.sauceDemoUrl).hostname,
      path: '/',
      expires: -1,
      httpOnly: false,
      secure: false,
      sameSite: 'Lax',
    },
  ],
  origins: [],
});
