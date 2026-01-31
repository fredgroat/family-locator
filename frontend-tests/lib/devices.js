const { request } = require("./api");

async function registerDevice(deviceId, platform = "browser") {
  return request("POST", "/browser-devices/register", {
    deviceId,
    platform
  });
}

async function getDevice(deviceId) {
  return request("GET", `/browser-devices/${deviceId}`);
}

module.exports = { registerDevice, getDevice };
