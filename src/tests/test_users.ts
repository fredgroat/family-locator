import { postJson, getPath, putJson, deletePath } from "../testUtils/utils";

describe("Users API", () => {
  let createdUserId: string;

  it("should create a new user", async () => {
    const userPayload = {
      username: "Test User",
      email: "test@example.com"
    };

    const res = await postJson("/users", userPayload);

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("id");
    expect(res.body.username).toBe(userPayload.username);

    createdUserId = res.body.id;
  });

  it("should fetch the created user by ID", async () => {
    const res = await getPath(`/users/${createdUserId}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("id", createdUserId);
    expect(res.body.username).toBe("Test User");
  });

  it("should update the user", async () => {
    const updatedPayload = {
      username: "Updated User"
    };

    const res = await putJson(`/users/${createdUserId}`, updatedPayload);

    expect(res.status).toBe(200);
    expect(res.body.username).toBe("Updated User");
  });

  it("should delete the user", async () => {
    const res = await deletePath(`/users/${createdUserId}`);
    expect(res.status).toBe(204);
  });

  it("should fail to fetch deleted user", async () => {
    const res = await getPath(`/users/${createdUserId}`);
    expect(res.status).toBe(404);
  });
});
