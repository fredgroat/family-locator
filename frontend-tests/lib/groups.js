const { request } = require("./api");

async function getGroups(deviceId) {
  return request("GET", `/groups/device/${deviceId}`);
}

async function getGroupById(groupId) {
  return request("GET", `/groups/${groupId}`);
}

async function getInvites(deviceId) {
  return request("GET", `/groups/invites/${deviceId}`);
}

async function acceptInvite(inviteId, deviceId) {
  return request("POST", `/groups/invites/accept`, {
    inviteId,
    deviceId
  });
}

module.exports = {
  getGroups,
  getGroupById,
  getInvites,
  acceptInvite
};
