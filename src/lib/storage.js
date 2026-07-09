const USERS_KEY = "therapy_users";
const SESSION_KEY = "therapy_session";
const RESET_KEY = "therapy_reset_tokens";
const CONVERSATIONS_KEY = "therapy_conversations";

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  } catch {
    return [];
  }
}

export function getPatientUsers() {
  return getUsers()
    .filter((u) => u.role === "user")
    .map(({ id, name, email, therapistId, createdAt }) => ({ id, name, email, therapistId, createdAt }));
}

export function getPatientsForTherapist(therapistId) {
  return getUsers()
    .filter((u) => u.role === "user" && u.therapistId === therapistId)
    .map(({ id, name, email, createdAt }) => ({ id, name, email, createdAt }));
}

export function getTherapistPatientList(therapistId, conversations = []) {
  const map = new Map();
  getPatientsForTherapist(therapistId).forEach((p) => map.set(p.id, p));
  conversations.forEach((c) => {
    if (!map.has(c.patientId)) {
      map.set(c.patientId, { id: c.patientId, name: c.patientName, email: "" });
    }
  });
  return [...map.values()];
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getUserDataKey(userId) {
  return `therapy_data_${userId}`;
}

export function getUserData(userId) {
  try {
    const data = JSON.parse(localStorage.getItem(getUserDataKey(userId)) || "{}");
    return {
      moods: data.moods || [],
      journals: data.journals || [],
      habits: data.habits || [],
    };
  } catch {
    return { moods: [], journals: [], habits: [] };
  }
}

export function saveUserData(userId, data) {
  localStorage.setItem(getUserDataKey(userId), JSON.stringify(data));
}

export function registerUser({ name, email, password, role = "user", therapistId = null }) {
  const users = getUsers();
  if (users.find((u) => u.email === email)) {
    return { error: "errors.emailExists" };
  }
  const user = {
    id: crypto.randomUUID(),
    name,
    email,
    password,
    role,
    therapistId,
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  saveUsers(users);
  if (role === "user") {
    saveUserData(user.id, { moods: [], journals: [], habits: [] });
  }
  return { user: { id: user.id, name: user.name, email: user.email, role: user.role, therapistId: user.therapistId } };
}

export function registerPatientByTherapist({ name, email, therapistId }) {
  const tempPassword = crypto.randomUUID().replace(/-/g, "").slice(0, 8);
  const result = registerUser({ name, email, password: tempPassword, role: "user", therapistId });
  if (result.error) return result;
  return { ...result, tempPassword };
}

export function loginUser({ email, password }) {
  const users = getUsers();
  const user = users.find((u) => u.email === email && u.password === password);
  if (!user) {
    return { error: "errors.invalidCredentials" };
  }
  const session = { id: user.id, name: user.name, email: user.email, role: user.role };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return { user: session };
}

export function getSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
  } catch {
    return null;
  }
}

export function logoutUser() {
  localStorage.removeItem(SESSION_KEY);
}

export function requestPasswordReset(email) {
  const users = getUsers();
  const user = users.find((u) => u.email === email);
  if (!user) {
    return { error: "errors.emailNotFound" };
  }
  const token = crypto.randomUUID();
  const tokens = JSON.parse(localStorage.getItem(RESET_KEY) || "{}");
  tokens[token] = { email, expiresAt: Date.now() + 3600000 };
  localStorage.setItem(RESET_KEY, JSON.stringify(tokens));
  return { token, message: "auth.resetMessage" };
}

export function resetPassword({ token, password }) {
  const tokens = JSON.parse(localStorage.getItem(RESET_KEY) || "{}");
  const entry = tokens[token];
  if (!entry || entry.expiresAt < Date.now()) {
    return { error: "errors.invalidToken" };
  }
  const users = getUsers();
  const user = users.find((u) => u.email === entry.email);
  if (!user) {
    return { error: "errors.userNotFound" };
  }
  user.password = password;
  saveUsers(users);
  delete tokens[token];
  localStorage.setItem(RESET_KEY, JSON.stringify(tokens));
  return { success: true };
}

export function generateId() {
  return crypto.randomUUID();
}

export function formatDate(date, lang = "sq") {
  return new Date(date).toLocaleDateString(lang === "en" ? "en-US" : "sq-AL", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function getWeekDates() {
  const dates = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    dates.push(d.toISOString().split("T")[0]);
  }
  return dates;
}

export function calculateStreak(completions) {
  if (!completions.length) return 0;
  const sorted = [...completions].sort().reverse();
  const today = new Date().toISOString().split("T")[0];
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split("T")[0];

  if (sorted[0] !== today && sorted[0] !== yesterdayStr) return 0;

  let streak = 0;
  let checkDate = new Date(sorted[0] === today ? today : yesterdayStr);

  for (const dateStr of sorted) {
    const expected = checkDate.toISOString().split("T")[0];
    if (dateStr === expected) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

function getConversationsRaw() {
  try {
    return JSON.parse(localStorage.getItem(CONVERSATIONS_KEY) || "[]");
  } catch {
    return [];
  }
}

export function getConversations() {
  return getConversationsRaw();
}

export function saveConversations(conversations) {
  localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(conversations));
}

export function getAllConversations() {
  return [...getConversationsRaw()].sort(
    (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
  );
}

export function getConversationForPatient(patientId) {
  return getConversationsRaw().find((c) => c.patientId === patientId) || null;
}

export function sendConversationMessage({
  patientId,
  patientName,
  senderId,
  senderRole,
  senderName,
  body,
}) {
  const trimmed = body.trim();
  if (!trimmed) return null;

  const conversations = getConversationsRaw();
  let conversation = conversations.find((c) => c.patientId === patientId);

  if (!conversation) {
    conversation = {
      id: crypto.randomUUID(),
      patientId,
      patientName,
      messages: [],
      updatedAt: new Date().toISOString(),
    };
    conversations.push(conversation);
  }

  const message = {
    id: crypto.randomUUID(),
    senderId,
    senderRole,
    senderName,
    body: trimmed,
    createdAt: new Date().toISOString(),
  };

  conversation.messages.push(message);
  conversation.updatedAt = message.createdAt;
  if (patientName) conversation.patientName = patientName;

  saveConversations(conversations);
  return { conversation, message };
}

export function formatDateTime(date, lang = "sq") {
  return new Date(date).toLocaleString(lang === "en" ? "en-US" : "sq-AL", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
