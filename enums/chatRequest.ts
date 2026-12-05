export enum ChatRequestStatus {
	pending = "pending",
	approved = "approved",
	declined = "declined",
}

// Who may send a user chat requests (private requests and group invites).
export enum ChatRequestsFrom {
	everyone = "everyone",
	// Only people the user follows (is subscribed to).
	following = "following",
}
