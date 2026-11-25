import { describe, beforeAll, afterAll, expect, test } from "@jest/globals";
import axios from "./helper/axios.js";
import { randomEmail, randomName, TEST_PASSWORD, authHeaders } from "./helper/helpers.js";

describe("Posts CRUD, search, views and ownership", () => {
  let authorToken;
  let otherToken;
  let postId;

  beforeAll(async () => {
    const u1 = await axios.post("/auth/register", {
      username: randomName(),
      email: randomEmail(),
      password: TEST_PASSWORD,
    });
    authorToken = u1.data.token;

    const u2 = await axios.post("/auth/register", {
      username: randomName(),
      email: randomEmail(),
      password: TEST_PASSWORD,
    });
    otherToken = u2.data.token;
  });

  afterAll(async () => {
    if (postId) {
      await axios.delete(`/posts/${postId}`, { headers: authHeaders(authorToken) }).catch(() => {});
    }
  });

  test("reject empty/short post with 400", async () => {
    await expect(
      axios.post("/posts", { title: "a", text: "short" }, { headers: authHeaders(authorToken) })
    ).rejects.toMatchObject({ response: { status: 400 } });
  });

  test("create post and normalize tags", async () => {
    const { data, status } = await axios.post(
      "/posts",
      {
        title: "Test Post About Express",
        text: "This is a simple test post body with enough characters.",
        category: "Backend",
        tags: ["#Express", "Node", "express"],
      },
      { headers: authHeaders(authorToken) }
    );

    expect(status).toBe(201);
    expect(data.tags).toEqual(["express", "node"]);
    expect(data.viewsCount).toBe(0);
    postId = data._id;
  });

  test("GET /posts/:id does not change views; POST /posts/:id/view counts once per cooldown", async () => {
    const get1 = await axios.get(`/posts/${postId}`);
    const get2 = await axios.get(`/posts/${postId}`);
    expect(get1.data.viewsCount).toBe(0);
    expect(get2.data.viewsCount).toBe(0);

    const v1 = await axios.post(`/posts/${postId}/view`, {}, { headers: authHeaders(authorToken) });
    const v2 = await axios.post(`/posts/${postId}/view`, {}, { headers: authHeaders(authorToken) });
    expect(v1.data.counted).toBe(true);
    expect(v1.data.viewsCount).toBe(1);
    expect(v2.data.counted).toBe(false);
    expect(v2.data.viewsCount).toBe(1);
  });

  test("search and filter posts", async () => {
    const { data, status } = await axios.get("/posts", {
      params: { category: "Backend", search: "Express" },
    });
    expect(status).toBe(200);
    expect(data.items.some((p) => p._id === postId)).toBe(true);
  });

  test("block another user from editing or deleting the post (403)", async () => {
    await expect(
      axios.patch(
        `/posts/${postId}`,
        { title: "Hacked", text: "Trying to edit someone else post" },
        { headers: authHeaders(otherToken) }
      )
    ).rejects.toMatchObject({ response: { status: 403 } });

    await expect(
      axios.delete(`/posts/${postId}`, { headers: authHeaders(otherToken) })
    ).rejects.toMatchObject({ response: { status: 403 } });
  });

  test("author can edit and delete own post", async () => {
    const upd = await axios.patch(
      `/posts/${postId}`,
      { title: "Updated Express Post", text: "Updated body content for the test post.", category: "Backend" },
      { headers: authHeaders(authorToken) }
    );
    expect(upd.status).toBe(200);
    expect(upd.data.title).toBe("Updated Express Post");

    const del = await axios.delete(`/posts/${postId}`, { headers: authHeaders(authorToken) });
    expect(del.status).toBe(200);
    expect(del.data.success).toBe(true);
    postId = null;
  });
});
