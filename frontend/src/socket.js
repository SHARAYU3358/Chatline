import { io } from "socket.io-client";

// Change this if your backend runs somewhere other than localhost:4000
export const API_BASE_URL = "http://localhost:4000";

// autoConnect: false -> we connect manually once the user has logged in.
export const socket = io(API_BASE_URL, {
  autoConnect: false,
});
