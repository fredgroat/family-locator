import { postJson, getPath, putJson, deletePath } from "../testUtils/utils";

function makeMessage() {
  return {
    sender_id: 1,
    receiver_id: 2,
    content: "Hello world"
  };
}

describe("Messages API", () => {
  let createdId: number;

  it("should create a new message", async () => {
    const payload = makeMessage();
    const res = await postJson("/messages", payload);

    expect(res.status).toBe(201);
    expect(res.body.entry).toHaveProperty("id");

    createdId = res.body.entry.id;
  });

  it("should fetch a single message", async () => {
    const res = await getPath(`/messages/${createdId}`);

    expect(res.status).toBe(200);
    expect(res.body.entry.id).toBe(createdId);
  });

  it("should update a message", async () => {
    const res = await putJson(`/messages/${createdId}`, {
      content: "Updated message"
    });

    expect(res.status).toBe(200);
    expect(res.body.entry.content).toBe("Updated message");
  });

  it("should delete a message", async () => {
    const res = await deletePath(`/messages/${createdId}`);

    expect(res.status).toBe(200);
    expect(res.body.entry.id).toBe(createdId);
  });
});
