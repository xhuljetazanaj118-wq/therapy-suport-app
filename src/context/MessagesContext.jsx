import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useAuth } from "./AuthContext";
import {
  getAllConversations,
  getConversationForPatient,
  sendConversationMessage,
} from "@/lib/storage";

const MessagesContext = createContext(null);

export function MessagesProvider({ children }) {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [version, setVersion] = useState(0);

  const refresh = useCallback(() => {
    setConversations(getAllConversations());
  }, []);

  useEffect(() => {
    refresh();
  }, [user, version, refresh]);

  const sendMessage = useCallback(
    (body, { patientId, patientName } = {}) => {
      if (!user || !body.trim()) return null;

      const targetPatientId = user.role === "therapist" ? patientId : user.id;
      const targetPatientName = user.role === "therapist" ? patientName : user.name;

      if (!targetPatientId) return null;

      const result = sendConversationMessage({
        patientId: targetPatientId,
        patientName: targetPatientName || "Përdorues",
        senderId: user.id,
        senderRole: user.role,
        senderName: user.name,
        body,
      });

      if (result) setVersion((v) => v + 1);
      return result;
    },
    [user]
  );

  const myConversation =
    user?.role === "user" ? getConversationForPatient(user.id) : null;

  return (
    <MessagesContext.Provider
      value={{
        conversations,
        myConversation,
        sendMessage,
        refresh,
      }}
    >
      {children}
    </MessagesContext.Provider>
  );
}

export function useMessages() {
  const ctx = useContext(MessagesContext);
  if (!ctx) throw new Error("useMessages must be used within MessagesProvider");
  return ctx;
}
