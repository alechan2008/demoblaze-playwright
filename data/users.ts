export type TestUser = Readonly<{
  username: string;
  password: string;
}>;

const DEFAULT_TEST_PASSWORD = 'Pw-123456!';

export function buildUniqueTestUser(usernamePrefix = 'alejandro'): TestUser {
  const uniqueSuffix = `${Date.now()}-${Math.floor(Math.random() * 100000)}`;

  return {
    username: `${usernamePrefix}-${uniqueSuffix}`,
    password: DEFAULT_TEST_PASSWORD,
  };
}