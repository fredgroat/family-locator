import request from "supertest";
import app from "../server";

describe("Auth API", () => {
  let createdUser: any;

  // REGISTER
  it("should register a new user", async () => {
    const res = await request(app)
      .post("/auth/register")
      .send({ username: "fred", password: "secret", email: "fred@example.com" });
    expect(res.status).toBe(201);
    expect(res.body.entry).toHaveProperty("id");
    createdUser = res.body.entry;
  });

  // LOGIN success
  it("should login with correct credentials", async () => {
    const res = await request(app)
      .post("/auth/login")
      .send({ username: "fred", password: "secret" });
    expect(res.status).toBe(200);
    expect(res.body.entry.username).toBe("fred");
  });

  // LOGIN failure
  it("should fail login with wrong password", async () => {
    const res = await request(app)
      .post("/auth/login")
      .send({ username: "fred", password: "wrongpass" });
    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty("error");
  });
});
