// zalo-socket.ts

import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

export const getZaloSocket = () => {
  if (!socket) {
    socket = io(`/zalo`, {
      path: "/socket.io",
      transports: ["websocket"],
      
    });    
    socket.on("connect", () => {
      console.log("Zalo socket connected");
    });
  }

  return socket;
};
