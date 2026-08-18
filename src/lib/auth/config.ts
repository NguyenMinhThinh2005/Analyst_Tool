export type AuthConfig = {
  username: string;
  password: string;
  sessionSecret: string;
};

export function isAuthDisabled() {
  return process.env.APP_AUTH_MODE === "disabled";
}

export function getAuthConfig(): AuthConfig | null {
  const username = process.env.APP_ADMIN_USERNAME;
  const password = process.env.APP_ADMIN_PASSWORD;
  const sessionSecret = process.env.APP_SESSION_SECRET;

  if (!username || !password || !sessionSecret || sessionSecret.length < 32) {
    return null;
  }

  return { username, password, sessionSecret };
}

export function safeEqual(left: string, right: string): boolean {
  if (left.length !== right.length) return false;

  let mismatch = 0;
  for (let index = 0; index < left.length; index += 1) {
    mismatch |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }

  return mismatch === 0;
}
