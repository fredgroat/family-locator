const { request } = require("./api");

async function getNotifications(deviceId) {
  return request("GET", `/notifications/inbox/${deviceId}`);
}

async function getNotificationById(notificationId) {
  return request("GET", `/notifications/${notificationId}`);
}

async function createNotification(deviceId, message) {
  return request("POST", `/notifications`, {
    device_id: deviceId,
    message
  });
}

module.exports = {
  getNotifications,
  getNotificationById,
  createNotification
};
