// test_locations.ts
import request from "supertest";
import app from "../server";

describe("Locations API", () => {
  let userId: string;
  let locationId: string;

  // 1. Create a user first
  it("should create a new user", async () => {
    const res = await request(app)
      .post("/users")
      .send({
        username: "tester_locations",
        email: "tester_locations@example.com"
      })
      .expect(201);

    expect(res.body).toHaveProperty("id");
    expect(typeof res.body.id).toBe("string");

    userId = res.body.id;
  });

  // 2. Create a location tied to that user
  it("should create a new location for the user", async () => {
    const res = await request(app)
      .post("/locations")
      .send({
        name: "Test Beach",
        latitude: -27.123456,
        longitude: 153.456789,
        user_id: userId
      })
      .expect(201);

    expect(res.body).toHaveProperty("id");
    expect(res.body).toHaveProperty("latitude");
    expect(res.body).toHaveProperty("longitude");
    expect(res.body).toHaveProperty("user_id");

    expect(res.body.user_id).toBe(userId);
    expect(res.body.latitude).toBeCloseTo(-27.123456, 5);
    expect(res.body.longitude).toBeCloseTo(153.456789, 5);

    locationId = res.body.id;
  });

  // 3. Fetch all locations and confirm the new one exists
  it("should fetch locations including the new one", async () => {
    const res = await request(app)
      .get("/locations")
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);

    const found = res.body.find((loc: any) => loc.id === locationId);

    expect(found).toBeDefined();
    expect(found.name).toBe("Test Beach");
    expect(found.user_id).toBe(userId);
    expect(found.latitude).toBeCloseTo(-27.123456, 5);
    expect(found.longitude).toBeCloseTo(153.456789, 5);
  });

  // 4. Fetch the location by ID
  it("should fetch the location by ID", async () => {
    const res = await request(app)
      .get(`/locations/${locationId}`)
      .expect(200);

    expect(res.body).toHaveProperty("id", locationId);
    expect(res.body).toHaveProperty("name", "Test Beach");
    expect(res.body.user_id).toBe(userId);
    expect(res.body.latitude).toBeCloseTo(-27.123456, 5);
    expect(res.body.longitude).toBeCloseTo(153.456789, 5);
  });

  // 5. Delete the location
  it("should delete the location", async () => {
    await request(app)
      .delete(`/locations/${locationId}`)
      .expect(204);
  });

  // 6. Confirm the location is gone
  it("should return 404 when fetching deleted location", async () => {
    await request(app)
      .get(`/locations/${locationId}`)
      .expect(404);
  });
});
