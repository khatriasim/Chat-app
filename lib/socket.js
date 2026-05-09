import { io } from "socket.io-client";

const socket = io("http://localhost:3000", {
  transports: ["websocket"],  // FORCE WEBSOCKET
  autoConnect: true,
  reconnection: true,
  reconnectionDelay: 500,
  reconnectionAttempts: 10,
});

export default socket;
