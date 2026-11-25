export const TEST_PASSWORD = "password123";
export const MOD_EMAIL = "mod@blog.local";
export const MOD_PASSWORD = "modpassword";

export function randomName() {
  return `user_${Math.floor(Math.random() * 100000)}`;
}

export function randomEmail() {
  return `test_${Math.floor(Math.random() * 100000)}@blog.test`;
}

export function authHeaders(token) {
  return { Authorization: `Bearer ${token}` };
}
