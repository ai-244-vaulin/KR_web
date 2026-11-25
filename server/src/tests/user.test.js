import { describe, expect, test } from "@jest/globals";
import axios from "./helper/axios.js";
import { randomEmail, randomName, TEST_PASSWORD, authHeaders } from "./helper/helpers.js";

describe("User auth routes", () => {
  const email = randomEmail();
  const username = randomName();
  let token;

  test("register new user (role forced to user, no passwordHash in response)", async () => {
    const { data, status } = await axios.post("/auth/register", {
      username,
      email,
      password: TEST_PASSWORD,
      role: "moderator",
    });

    expect(status).toBe(201);
    expect(data.email).toBe(email);
    expect(data.role).toBe("user");
    expect(data.passwordHash).toBeUndefined();
    expect(data.token).toBeTruthy();

    token = data.token;
  });

  test("reject duplicate email with 409", async () => {
    await expect(
      axios.post("/auth/register", { username: randomName(), email, password: TEST_PASSWORD })
    ).rejects.toMatchObject({ response: { status: 409 } });
  });

  test("login with valid credentials", async () => {
    const { data, status } = await axios.post("/auth/login", {
      email,
      password: TEST_PASSWORD,
    });

    expect(status).toBe(200);
    expect(data.token).toBeTruthy();
    expect(data.passwordHash).toBeUndefined();
  });

  test("reject wrong password with 401", async () => {
    await expect(
      axios.post("/auth/login", { email, password: "wrongpassword" })
    ).rejects.toMatchObject({ response: { status: 401 } });
  });

  test("get /auth/me with token and reject without token", async () => {
    const res = await axios.get("/auth/me", { headers: authHeaders(token) });
    expect(res.status).toBe(200);
    expect(res.data.email).toBe(email);

    await expect(axios.get("/auth/me")).rejects.toMatchObject({
      response: { status: 401 },
    });
  });
});
