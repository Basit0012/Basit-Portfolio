// Counts who has been here and who is here now. No names, no IP addresses: each browser makes up a random id for itself.

/** Someone who hasn't been heard from for this long has left. The page speaks up every 30 seconds. */
export const AWAY = 70_000
const ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/

