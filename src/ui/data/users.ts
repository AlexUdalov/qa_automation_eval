import { env } from '../../env';

export interface Credentials {
  readonly username: string;
  readonly password: string;
}

const withSharedPassword = (username: string): Credentials => ({
  username,
  password: env.sauceDemoPassword,
});

export const users = {
  standard: withSharedPassword('standard_user'),
  lockedOut: withSharedPassword('locked_out_user'),
} as const satisfies Record<string, Credentials>;
