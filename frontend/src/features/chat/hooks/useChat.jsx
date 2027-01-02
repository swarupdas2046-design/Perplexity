import { initializeSocketServer } from "../services/chat.socket";

const useChat = () => {
  return {
    initializeSocketServer,
  };
};

export default useChat;
