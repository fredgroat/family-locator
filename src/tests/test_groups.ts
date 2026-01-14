import { describe, it, expect } from "@jest/globals";
import { makeGroup, postJson, getPath, putJson, deletePath } from "../testUtils/utils";

describe("Groups API", () => {
  let createdGroupId: string;

  it("should create a new group", async () => {
    const groupPayload = makeGroup();
    const res = await postJson("/groups", groupPayload);

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("id");
    expect(res.body.name).toBe(groupPayload.name);

    createdGroupId = res.body.id;
  });

  it("should fail to create group without name", async () => {
    const res = await postJson("/groups", { description: "No name provided" });
    expect(res.status).toBe(400);
  });

  it("should fetch the created group by ID", async () => {
    const res = await getPath(`/groups/${createdGroupId}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("id", createdGroupId);
  });

  it("should update the group", async () => {
    const updatedPayload = { name: "Updated Group" };
    const res = await putJson(`/groups/${createdGroupId}`, updatedPayload);

    expect(res.status).toBe(200);
    expect(res.body.name).toBe("Updated Group");
  });

  it("should fail to update non-existent group", async () => {
    const res = await putJson("/groups/does-not-exist", { name: "Ghost Group" });
    expect(res.status).toBe(404);
  });

  it("should delete the group", async () => {
    const res = await deletePath(`/groups/${createdGroupId}`);
    expect(res.status).toBe(204);
  });

  it("should fail to fetch deleted group", async () => {
    const res = await getPath(`/groups/${createdGroupId}`);
    expect(res.status).toBe(404);
  });
});
