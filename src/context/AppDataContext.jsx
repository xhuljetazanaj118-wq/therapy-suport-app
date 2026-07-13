import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useAuth } from "./AuthContext";
import { api } from "@/lib/api";

const AppDataContext = createContext(null);

export function AppDataProvider({ children }) {
  const { user } = useAuth();
  const [data, setData] = useState({ moods: [], journals: [], habits: [] });
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!user || user.role !== "user") {
      setData({ moods: [], journals: [], habits: [] });
      return;
    }
    setLoading(true);
    const result = await api.getMyData();
    if (!result.error) {
      setData({
        moods: result.moods || [],
        journals: result.journals || [],
        habits: result.habits || [],
      });
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addMood = async (mood) => {
    const result = await api.addMood({
      date: new Date().toISOString().split("T")[0],
      score: mood.score,
      tags: mood.tags,
      note: mood.note || "",
    });
    if (!result.error) {
      setData((prev) => ({ ...prev, moods: [result, ...prev.moods] }));
      return result;
    }
    return null;
  };

  const addJournal = async (entry) => {
    const result = await api.addJournal({
      title: entry.title,
      content: entry.content,
      mood: entry.mood ?? null,
    });
    if (!result.error) {
      setData((prev) => ({ ...prev, journals: [result, ...prev.journals] }));
      return result;
    }
    return null;
  };

  const updateJournal = async (id, updates) => {
    const result = await api.updateJournal(id, updates);
    if (!result.error) {
      setData((prev) => ({
        ...prev,
        journals: prev.journals.map((j) => (j.id === id ? result : j)),
      }));
    }
  };

  const deleteJournal = async (id) => {
    const result = await api.deleteJournal(id);
    if (!result.error) {
      setData((prev) => ({
        ...prev,
        journals: prev.journals.filter((j) => j.id !== id),
      }));
    }
  };

  const addHabit = async (habit) => {
    const result = await api.addHabit({
      title: habit.title,
      type: habit.type,
      description: habit.description || "",
    });
    if (!result.error) {
      setData((prev) => ({ ...prev, habits: [...prev.habits, result] }));
      return result;
    }
    return null;
  };

  const toggleHabitComplete = async (id) => {
    const result = await api.toggleHabit(id);
    if (!result.error) {
      setData((prev) => ({
        ...prev,
        habits: prev.habits.map((h) => (h.id === id ? result : h)),
      }));
    }
  };

  const deleteHabit = async (id) => {
    const result = await api.deleteHabit(id);
    if (!result.error) {
      setData((prev) => ({
        ...prev,
        habits: prev.habits.filter((h) => h.id !== id),
      }));
    }
  };

  return (
    <AppDataContext.Provider
      value={{
        moods: data.moods,
        journals: data.journals,
        habits: data.habits,
        loading,
        refresh,
        addMood,
        addJournal,
        updateJournal,
        deleteJournal,
        addHabit,
        toggleHabitComplete,
        deleteHabit,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error("useAppData must be used within AppDataProvider");
  return ctx;
}
