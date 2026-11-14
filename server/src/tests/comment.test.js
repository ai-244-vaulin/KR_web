import { jest, describe, beforeAll, expect, afterAll, test } from "@jest/globals"

import axios from "./helper/axios.js"
import { randomEmail, randomName, DEFAULT_PASSWORD_FOR_DEVELOPING } from "./helper/helpers.js";

if (process.env.DEBUG_MODE === 'true') {
    jest.setTimeout(600000);
}

describe("Test comments functionality", () => {
    let postId;
    let userToken;
    let userId;
    const headers = {};

    beforeAll(async () => {
        const createNewTestUser = await axios.post("/auth/register", {
            username: randomName(),
            email: randomEmail(),
            passwordHash: DEFAULT_PASSWORD_FOR_DEVELOPING,
        });

        userToken = createNewTestUser.data.token;
        userId = createNewTestUser.data._id;
        headers["Authorization"] = userToken;

        const createNewTestPost = await axios.post("/posts", {
            title: "! New post for testing comments ",
            text: "text",
            tags: ["test", "comment", "pls"]
        }, { headers });

        postId = createNewTestPost.data._id;
    });

    afterAll(async () => {
        // Deletes test user
        await axios.delete("/auth/delete", { headers });

        // Deletes test post
        await axios.delete(`/posts/${postId}`, { headers });
    });

    test("Create a comment", async () => {
        const body = {
            "user": userId,
            "post": postId,
            "text": "My test comment"
        };

        const { data, status } = await axios.post(`/posts/${postId}/comments`, body, { headers });
        expect(status).toBe(200);
        expect(data).toMatchObject({
            success: true,
            message: expect.any(String),
            comment: {
                user: userId,
                post: postId,
                text: expect.any(String),
                _id: expect.any(String),
            },
        });
    });
});

describe("Delete comments with post", () => {
    let postId;
    let userToken;
    let userId;
    let commentId;
    const headers = {};

    beforeAll(async () => {
        const createNewTestUser = await axios.post("/auth/register", {
            username: randomName(),
            email: randomEmail(),
            passwordHash: DEFAULT_PASSWORD_FOR_DEVELOPING,
        });

        userToken = createNewTestUser.data.token;
        userId = createNewTestUser.data._id;
        headers["Authorization"] = userToken;

        const createNewTestPost = await axios.post("/posts", {
            title: "! New post for testing comments ",
            text: "text",
            tags: ["test", "comment", "pls"]
        }, { headers });

        postId = createNewTestPost.data._id;

        const createComment = await axios.post(`/posts/${postId}/comments`, {
            "user": userId,
            "post": postId,
            "text": "My test comment"
        }, { headers });

        commentId = createComment.data.comment._id;
    });

    afterAll(async () => {
        // Deletes test user
        await axios.delete("/auth/delete", { headers });
    });

    test("Delete post with comment", async () => {
        const firstGetCommentsFromPost = await axios.get(`/posts/${postId}/comments`, { headers });
        let commentsCount = firstGetCommentsFromPost.data.comments.length;

        expect(commentsCount).toBe(1);

        const deletePostWithComments = await axios.delete(`/posts/${postId}`, { headers });
        expect(deletePostWithComments.status).toBe(200);

        const secondGetCommentsFromPost = await axios.get(`/posts/${postId}/comments`, { headers });
        expect(secondGetCommentsFromPost.data.comments.length).toBe(0);
    });
});

describe('Check comment count in post', () => { 
    let postId;
    let userToken;
    let userId;
    const headers = {};

    beforeAll(async () => {
        const createNewTestUser = await axios.post("/auth/register", {
            username: randomName(),
            email: randomEmail(),
            passwordHash: DEFAULT_PASSWORD_FOR_DEVELOPING,
        });

        userToken = createNewTestUser.data.token;
        userId = createNewTestUser.data._id;
        headers["Authorization"] = userToken;

        const createNewTestPost = await axios.post("/posts", {
            title: "! New post for testing comments ",
            text: "text",
            tags: ["test", "comment", "pls"]
        }, { headers });

        postId = createNewTestPost.data._id;
    });

    afterAll(async () => {
        await axios.delete("/auth/delete", { headers });
        await axios.delete(`/posts/${postId}`, { headers });
    });

    test("Check comment count in post", async () => {
        const getPostFirstly = await axios.get(`/posts/${postId}`);
        expect(getPostFirstly.status).toBe(200);
        expect(getPostFirstly.data.amountOfComments).toBe(0);

        const createFirstComment = await axios.post(`/posts/${postId}/comments`, {
            "user": userId,
            "post": postId,
            "text": "My test comment"
        }, { headers });

        const getPostSecond= await axios.get(`/posts/${postId}`);
        expect(getPostSecond.status).toBe(200);
        expect(getPostSecond.data.amountOfComments).toBe(1);

        const createSecondComment = await axios.post(`/posts/${postId}/comments`, {
            "user": userId,
            "post": postId,
            "text": "My test comment"
        }, { headers });

        const getPostThird = await axios.get(`/posts/${postId}`);
        expect(getPostThird.status).toBe(200);
        expect(getPostThird.data.amountOfComments).toBe(2);
    });
})

