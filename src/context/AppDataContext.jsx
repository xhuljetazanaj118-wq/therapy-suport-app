import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useAuth } from "./AuthContext";
import { getUserData, saveUserData, generateId } from "@/lib/storage";

const AppDataContext = createContext(null);

export function AppDataProvider({ children }) {
  const { user } = useAuth();
  const [data, setData] = useState({ moods: [], journals: [], habits: [] });

  useEffect(() => {
    if (user) {
      setData(getUserData(user.id));
    } else {
      setData({ moods: [], journals: [], habits: [] });
    }
  }, [user]);

  const persist = useCallback(
    (newData) => {
      setData(newData);
      if (user) saveUserData(user.id, newData);
    },
    [user]
  );

  const addMood = (mood) => {
    const entry = {
      id: generateId(),
      date: new Date().toISOString().split("T")[0],
      score: mood.score,
      tags: mood.tags,
      note: mood.note || "",
      createdAt: new Date().toISOString(),
    };
    persist({ ...data, moods: [entry, ...data.moods] });
    return entry;
  };

  const addJournal = (entry) => {
    const journal = {
      id: generateId(),
      title: entry.title,
      content: entry.content,
      mood: entry.mood ?? null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    persist({ ...data, journals: [journal, ...data.journals] });
    return journal;
  };

  const updateJournal = (id, updates) => {
    const journals = data.journals.map((j) =>
      j.id === id ? { ...j, ...updates, updatedAt: new Date().toISOString() } : j
    );
    persist({ ...data, journals });
  };

  const deleteJournal = (id) => {
    persist({ ...data, journals: data.journals.filter((j) => j.id !== id) });
  };

  const addHabit = (habit) => {
    const newHabit = {
      id: generateId(),
      title: habit.title,
      type: habit.type,
      description: habit.description || "",
      completions: [],
      createdAt: new Date().toISOString(),
    };
    persist({ ...data, habits: [...data.habits, newHabit] });
    return newHabit;
  };

  const toggleHabitComplete = (id) => {
    const today = new Date().toISOString().split("T")[0];
    const habits = data.habits.map((h) => {
      if (h.id !== id) return h;
      const hasToday = h.completions.includes(today);
      return {
        ...h,
        completions: hasToday
          ? h.completions.filter((d) => d !== today)
          : [...h.completions, today],
      };
    });
    persist({ ...data, habits });
  };

  const deleteHabit = (id) => {
    persist({ ...data, habits: data.habits.filter((h) => h.id !== id) });
  };

  return (
    <AppDataContext.Provider
      value={{
        moods: data.moods,
        journals: data.journals,
        habits: data.habits,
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
