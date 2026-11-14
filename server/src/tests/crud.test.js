import { jest, describe, beforeAll, expect, afterAll, test } from "@jest/globals"

import axios from "./helper/axios.js"
import { randomEmail, randomName, DEFAULT_PASSWORD_FOR_DEVELOPING } from "./helper/helpers.js";

if (process.env.DEBUG_MODE === 'true') {
    jest.setTimeout(600000);
}

describe("Post (Articles) CRUD operations", () => {
    let postId;
    let authToken;
    const headers = {};

    beforeAll(async () => {
        const { data } = await axios.post("/auth/register", {
            username: randomName(),
            email: randomEmail(),
            passwordHash: DEFAULT_PASSWORD_FOR_DEVELOPING,
        });

        authToken = data.token;
        headers["Authorization"] = authToken;
    });

    afterAll(async () => {
        await axios.delete("/auth/delete", { headers });
    });

    test("Create a new simple post", async () => {
        const newPostData = {
            title: "! New post for testing CRUD operations on post",
            text: "text",
            tags: ["test", "crud", "post", "pls"]
        };

        const { data, status } = await axios.post("/posts", newPostData, { headers });

        expect(status).toBe(200);
        expect(data).toMatchObject({
            _id: expect.any(String),
            title: newPostData.title,
            text: newPostData.text,
            viewsCount: 0,
            user: expect.any(String),
        });

        postId = data._id;
    });

    describe("Get all created post", () => {
        let postIds = [];
        beforeAll(async () => {
            const postsToCreate = [1, 2, 3].map(i => ({
                title: `newmypost${i}`,
                text: "new post text",
                tags: ["test", "me", "pls"]
            })); 

            const requests = postsToCreate.map(postData =>
                axios.post("/posts", postData, { headers })
            );

            const responses = await Promise.all(requests);
            postIds = responses.map(req => req.data._id);
        });
        afterAll(async () => {
            for (const id of postIds) {
                await axios.delete(`/posts/${id}`, { headers });
            }
        });
        test("Should return all 3 posts", async () => {
            let { data, status } = await axios.get("/posts");
            expect(status).toBe(200);
            expect(Array.isArray(data)).toBe(true);
            expect(data.length).toBeGreaterThanOrEqual(3);
        });
    });

    test("Get this post", async () => {
        let { data, status } = await axios.get(`/posts/${postId}`);

        expect(status).toBe(200);

        expect(data).toMatchObject({
            _id: expect.any(String),
            title: expect.any(String),
            text: expect.any(String),
            tags: expect.arrayContaining([expect.any(String)]),
            viewsCount: expect.any(Number),
            user: expect.objectContaining({
                username: expect.any(String),
                email: expect.any(String),
            })
        })
    });

    test("Check post's view has to been updated", async () => {
        let firstViewCount;
        let firstReq = await axios.get(`/posts/${postId}`);

        expect(firstReq.status).toBe(200);
        firstViewCount = firstReq.data.viewsCount

        let secondReq = await axios.get(`/posts/${postId}`);

        expect(secondReq.status).toBe(200);
        expect(secondReq.data.viewsCount).toBe(firstViewCount + 1);
    });

    test("Patch post", async () => {
        const newPostData = {
            title: "Updated Post Title",
            text: "updme",
        };

        const { data, status } = await axios.patch(`/posts/${postId}`, newPostData, { headers });

        expect(status).toBe(200);
        expect(data.success).toBe(true);
    });

    test("Remove post", async () => {
        const { data, status } = await axios.delete(`/posts/${postId}`, { headers });
        expect(status).toBe(200);
        expect(data.success).toBe(true);
    });
});