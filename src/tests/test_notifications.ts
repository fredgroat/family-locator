import { postJson, getPath, deletePath } from "../testUtils/utils";

function makeNotification() {
  return {
    user_id: 1,
    type: "alert",
    message: "Test notification"
  };
}

describe("Notifications API", () => {
  let createdId: number;

  it("should create a new notification", async () => {
    const payload = makeNotification();
    const res = await postJson("/notifications", payload);

    expect(res.status).toBe(201);
    expect(res.body.entry).toHaveProperty("id");

    createdId = res.body.entry.id;
  });

  it("should fetch the created notification", async () => {
    const res = await getPath(`/notifications/${createdId}`);

    expect(res.status).toBe(200);
    expect(res.body.entry.id).toBe(createdId);
  });

  it("should delete the notification", async () => {
    const res = await deletePath(`/notifications/${createdId}`);

    expect(res.status).toBe(200);
    expect(res.body.entry.id).toBe(createdId);
  });
});
