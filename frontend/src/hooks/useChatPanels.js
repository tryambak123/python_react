import { useCallback, useState } from "react";
import axios from "axios";

export function useChatPanels() {
  const [chatInput, setChatInput] = useState("");
  const [chatInputRAG, setChatInputRAG] = useState("");
  const [chatMessages, setChatMessages] = useState([
    { text: "Hello! How can I help you today?", sender: "bot" },
  ]);
  const [chatMessagesRAG, setChatMessagesRAG] = useState([
    { text: "Hello! I am LLM with RAG. How can I help you today?", sender: "bot" },
  ]);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatLoadingRAG, setChatLoadingRAG] = useState(false);

  const handleChatSend = useCallback(
    async (event) => {
      event.preventDefault();
      if (!chatInput.trim()) return;

      const userMessage = { text: chatInput, sender: "user" };
      setChatMessages((prev) => [...prev, userMessage]);
      setChatInput("");
      setChatLoading(true);

      try {
        const response = await axios.post("http://localhost:8000/api/chat", {
          message: chatInput,
        });
        setChatMessages((prev) => [...prev, { text: response.data.reply, sender: "bot" }]);
      } catch (err) {
        console.error("Error contacting backend chatbot:", err);
        setChatMessages((prev) => [...prev, { text: "Sorry, something went wrong.", sender: "bot" }]);
      } finally {
        setChatLoading(false);
      }
    },
    [chatInput]
  );

  const handleChatSendWithRag = useCallback(
    async (event) => {
      event.preventDefault();
      if (!chatInputRAG.trim()) return;

      const userMessage = { text: chatInputRAG, sender: "user" };
      setChatMessagesRAG((prev) => [...prev, userMessage]);
      setChatInputRAG("");
      setChatLoadingRAG(true);

      try {
        const response = await axios.post("http://localhost:8000/api/chat_with_rag", {
          message: chatInputRAG,
        });
        setChatMessagesRAG((prev) => [...prev, { text: response.data.reply, sender: "bot" }]);
      } catch (err) {
        console.error("Error contacting backend chatbot:", err);
        setChatMessagesRAG((prev) => [...prev, { text: "Sorry, something went wrong.", sender: "bot" }]);
      } finally {
        setChatLoadingRAG(false);
      }
    },
    [chatInputRAG]
  );

  return {
    chatInput,
    chatInputRAG,
    setChatInput,
    setChatInputRAG,
    chatMessages,
    chatMessagesRAG,
    chatLoading,
    chatLoadingRAG,
    handleChatSend,
    handleChatSendWithRag,
  };
}
