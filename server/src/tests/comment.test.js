import { describe, beforeAll, afterAll, expect, test } from "@jest/globals";
import axios from "./helper/axios.js";
import {
  randomEmail,
  randomName,
  TEST_PASSWORD,
  MOD_EMAIL,
  MOD_PASSWORD,
  authHeaders,
} from "./helper/helpers.js";

describe("Comments, bookmarks and moderation", () => {
  let user1Token;
  let user1Id;
  let user2Token;
  let modToken;
  let postId;
  let commentId;

  beforeAll(async () => {
    const u1 = await axios.post("/auth/register", {
      username: randomName(),
      email: randomEmail(),
      password: TEST_PASSWORD,
    });
    user1Token = u1.data.token;
    user1Id = u1.data._id;

    const u2 = await axios.post("/auth/register", {
      username: randomName(),
      email: randomEmail(),
      password: TEST_PASSWORD,
    });
    user2Token = u2.data.token;

    const mod = await axios.post("/auth/login", {
      email: MOD_EMAIL,
      password: MOD_PASSWORD,
    });
    modToken = mod.data.token;

    const post = await axios.post(
      "/posts",
      {
        title: "Post for testing comments and bookmarks",
        text: "Simple body text for testing comments, reports and moderation.",
        category: "General",
      },
      { headers: authHeaders(user1Token) }
    );
    postId = post.data._id;
  });

  afterAll(async () => {
    if (postId) {
      await axios.delete(`/posts/${postId}`, { headers: authHeaders(user1Token) }).catch(() => {});
    }
  });

  test("create comment (uses user from token, ignores forged body user) and reject >1000 chars", async () => {
    const res = await axios.post(
      `/posts/${postId}/comments`,
      { user: "507f1f77bcf86cd799439011", text: "Test comment <script>alert(1)</script>" },
      { headers: authHeaders(user1Token) }
    );
    expect(res.status).toBe(201);
    expect(res.data.comment.user._id).toBe(user1Id);
    commentId = res.data.comment._id;

    await expect(
      axios.post(`/posts/${postId}/comments`, { text: "x".repeat(1001) }, { headers: authHeaders(user1Token) })
    ).rejects.toMatchObject({ response: { status: 400 } });
  });

  test("save bookmark and reject duplicate save with 409", async () => {
    const b1 = await axios.post("/bookmarks", { postId }, { headers: authHeaders(user1Token) });
    expect(b1.status).toBe(201);

    await expect(
      axios.post("/bookmarks", { postId }, { headers: authHeaders(user1Token) })
    ).rejects.toMatchObject({ response: { status: 409 } });

    const del = await axios.delete(`/bookmarks/${postId}`, { headers: authHeaders(user1Token) });
    expect(del.status).toBe(200);
  });

  test("report comment, block regular user from moderation, moderator hides comment", async () => {
    const rep = await axios.post(
      `/comments/${commentId}/report`,
      { reason: "Suspicious html script in comment" },
      { headers: authHeaders(user2Token) }
    );
    expect(rep.status).toBe(201);

    // Regular user cannot open moderation queue
    await expect(
      axios.get("/moderation/reports", { headers: authHeaders(user2Token) })
    ).rejects.toMatchObject({ response: { status: 403 } });

    // Moderator hides comment
    const hide = await axios.patch(
      `/moderation/comments/${commentId}/hide`,
      { reason: "Violates rules" },
      { headers: authHeaders(modToken) }
    );
    expect(hide.status).toBe(200);
    expect(hide.data.comment.isHidden).toBe(true);

    // Public list should not include hidden comment
    const pub = await axios.get(`/posts/${postId}/comments`);
    expect(pub.data.comments.some((c) => c._id === commentId)).toBe(false);

    // Moderator with includeHidden=true can still see it
    const modView = await axios.get(`/posts/${postId}/comments?includeHidden=true`, {
      headers: authHeaders(modToken),
    });
    expect(modView.data.comments.some((c) => c._id === commentId)).toBe(true);
  });
});
