import { Server } from "socket.io";
import ApiError from "../utils/spiError.js";

let io;

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: "http://localhost:5173",
      credentials: true,
    },
  });

  console.log("Socket server connected SuccessFully");

  io.on("connection", (socket) => {
    console.log("A User Connected ", socket.id);
  });
};

export const getIo = () => {
  if (!io) {
    throw new ApiError(500, "Socket.io not initialized");
  }
  return io;
};
