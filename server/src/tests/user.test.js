import { jest, describe, beforeAll, expect, afterAll, test } from "@jest/globals"

import axios from "./helper/axios.js"
import { randomEmail, randomName, DEFAULT_PASSWORD_FOR_DEVELOPING } from "./helper/helpers.js";

if (process.env.DEBUG_MODE === 'true') {
    jest.setTimeout(600000);
}

describe("User accounc functionallity", () => {
    let userEmail;
    let authToken;
    let userId;


    test("Create a new user", async () => {
        const { data, status } = await axios.post("/auth/register", {
            "username": randomName(),
            "email": randomEmail(),
            "passwordHash": DEFAULT_PASSWORD_FOR_DEVELOPING,
        });

        expect(status).toBe(200);
        expect(data).toMatchObject({
            _id: expect.any(String),
            username: expect.any(String),
            email: expect.any(String),
            passwordHash: expect.any(String),
            token: expect.any(String),
        });

        userEmail = data.email;
        userId = data._id;
        authToken = data.token;
    });

    test("Login user", async () => {
        const { data, status } = await axios.post("/auth/login", {
            "email": userEmail,
            "passwordHash": DEFAULT_PASSWORD_FOR_DEVELOPING,
        });

        expect(status).toBe(200);
        expect(data).toMatchObject({
            _id: expect.any(String),
            username: expect.any(String),
            email: expect.any(String),
            passwordHash: expect.any(String),
            token: expect.any(String),
        });
    });

    test("Authenticate user with token", async () => {
        const { data, status } = await axios.get("/auth/me", {
            headers: {
                "Authorization": authToken,
            },
        });

        expect(status).toBe(200);
        expect(data).toMatchObject({
            _id: expect.any(String),
            username: expect.any(String),
            email: expect.any(String),
        });
    });

    test("Delete user account", async () => {
        const { data, status } = await axios.delete("/auth/delete", {
            headers: {
                "Authorization": authToken,
            },
        });

        expect(status).toBe(200);
        expect(data).toMatchObject({
            message: expect.any(String),
        });
    });

    test("Log in user when he was deleted (negative test)", async () => {
        try {
            const { data, status } = await axios.post("/auth/login", {
                "email": userEmail,
                "passwordHash": DEFAULT_PASSWORD_FOR_DEVELOPING,
            });
        } catch (err) {
            expect(err.response.status).toBe(404);
            expect(err.response.data).toMatchObject({
                message: expect.any(String),
            });
        }
    });
});