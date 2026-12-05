"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatRequestsFrom = exports.ChatRequestStatus = void 0;
var ChatRequestStatus;
(function (ChatRequestStatus) {
    ChatRequestStatus["pending"] = "pending";
    ChatRequestStatus["approved"] = "approved";
    ChatRequestStatus["declined"] = "declined";
})(ChatRequestStatus || (exports.ChatRequestStatus = ChatRequestStatus = {}));
// Who may send a user chat requests (private requests and group invites).
var ChatRequestsFrom;
(function (ChatRequestsFrom) {
    ChatRequestsFrom["everyone"] = "everyone";
    // Only people the user follows (is subscribed to).
    ChatRequestsFrom["following"] = "following";
})(ChatRequestsFrom || (exports.ChatRequestsFrom = ChatRequestsFrom = {}));
