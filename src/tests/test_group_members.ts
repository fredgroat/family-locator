import { postJson, getPath, deletePath } from "../testUtils/utils";

function makeGroupMember() {
  return {
    group_id: 1,
    user_id: 1,
    role: "member"
  };
}

describe("Group Members API", () => {
  let createdId: number;

  it("should add a new group member", async () => {
    const payload = makeGroupMember();
    const res = await postJson("/group_members", payload);

    expect(res.status).toBe(201);
    expect(res.body.entry).toHaveProperty("id");

    createdId = res.body.entry.id;
  });

  it("should fetch the created group member", async () => {
    const res = await getPath(`/group_members/${createdId}`);

    expect(res.status).toBe(200);
    expect(res.body.entry.id).toBe(createdId);
  });

  it("should delete the group member", async () => {
    const res = await deletePath(`/group_members/${createdId}`);

    expect(res.status).toBe(200);
    expect(res.body.entry.id).toBe(createdId);
  });
});
