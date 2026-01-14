import request from "supertest";
import app from "../server";

// Wrap supertest(app) once here
export const api = request(app);

// Generic helpers
export const postJson = (path: string, body: any) => api.post(path).send(body);
export const getPath = (path: string) => api.get(path);
export const putJson = (path: string, body: any) => api.put(path).send(body);
export const deletePath = (path: string) => api.delete(path);

// Payload factories for each entity
export const makeUser = () => ({ name: "Test User", email: "user@example.com" });
export const makeLocation = () => ({ userId: "1", latitude: -27.0, longitude: 153.1 });
export const makeGroup = () => ({ name: "Test Group", description: "Demo group" });
export const makeMessage = () => ({ groupId: "1", senderId: "1", content: "Hello world" });
export const makeNotification = () => ({ userId: "1", message: "Test notification" });
export const makeGroupMember = () => ({ groupId: "1", userId: "1" });
