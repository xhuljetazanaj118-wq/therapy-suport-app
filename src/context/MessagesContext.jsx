import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useAuth } from "./AuthContext";
import { api } from "@/lib/api";

const MessagesContext = createContext(null);

export function MessagesProvider({ children }) {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [myTherapist, setMyTherapist] = useState(null);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) {
      setConversations([]);
      setMyTherapist(null);
      return;
    }

    setLoading(true);
    const result = await api.getConversations();
    if (!result.error) {
      setConversations(Array.isArray(result) ? result : []);
    }

    if (user.role === "user" && user.therapistId) {
      const therapists = await api.getTherapists();
      if (!therapists.error) {
        setMyTherapist(therapists.find((t) => t.id === user.therapistId) || null);
      }
    } else {
      setMyTherapist(null);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const sendMessage = useCallback(
    async (body, { patientId, patientName } = {}) => {
      if (!user || !body.trim()) return null;

      const payload =
        user.role === "therapist"
          ? { patientId, patientName, body }
          : { body };

      const result = await api.sendMessage(payload);
      if (!result.error) {
        await refresh();
      }
      return result.error ? null : result;
    },
    [user, refresh]
  );

  const myConversation =
    user?.role === "user"
      ? conversations.find(
          (c) => c.patientId === user.id && c.therapistId === user.therapistId
        ) || null
      : null;

  return (
    <MessagesContext.Provider
      value={{
        conversations,
        myConversation,
        myTherapist,
        patientProfile: user?.role === "user" ? user : null,
        sendMessage,
        refresh,
        loading,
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
