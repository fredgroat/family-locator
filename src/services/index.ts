// src/services/index.ts

import * as locationService from "./locationService";
import * as deviceHeartbeatService from "./deviceHeartbeatService";
import * as deviceStatusService from "./deviceStatusService";

import browserDeviceService from "./browserDeviceService";
import * as deviceService from "./deviceService";
import * as deviceSettingsService from "./deviceSettingsService";

import * as geofenceService from "./geofenceService";
import * as geofenceEventService from "./geofenceEventService";

import * as alertEventService from "./alertEventService";
import * as alertTriggerService from "./alertTriggerService";

import * as notificationService from "./notificationService";
import * as notificationQueueService from "./notificationQueueService";
import * as notificationHistoryService from "./notificationHistoryService";

import groupService from "./groupService";
import * as groupMemberService from "./groupMemberService";

import * as groupInviteService from "./groupInviteService";

import * as messageService from "./messageService";

import * as userService from "./userService";
//import * as authService from "./authService";

import * as systemJobService from "./systemJobService";

const services = {
  locationService,
  deviceHeartbeatService,
  deviceStatusService,

  deviceService,
  deviceSettingsService,

  geofenceService,
  geofenceEventService,

  alertEventService,
  alertTriggerService,

  notificationService,
  notificationQueueService,
  notificationHistoryService,

  groupService,
  groupMemberService,

  groupInviteService,

  messageService,

  userService,
  //authService,

  systemJobService,

  // ⭐ NEW EXPORT
  browserDeviceService,
};

export default services;
