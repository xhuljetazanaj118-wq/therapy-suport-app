import {
  LayoutDashboard,
  Smile,
  BookOpen,
  Target,
  Phone,
  MessageSquare,
  UserPlus,
} from "lucide-react";

export const baseNavKeys = [
  { to: "/dashboard", key: "nav.dashboard", icon: LayoutDashboard },
  { to: "/mood", key: "nav.mood", icon: Smile },
  { to: "/journal", key: "nav.journal", icon: BookOpen },
  { to: "/habits", key: "nav.habits", icon: Target },
  { to: "/messages", key: "nav.messages", icon: MessageSquare },
  { to: "/emergency", key: "nav.emergency", icon: Phone },
];

export const therapistNavKeys = [
  { to: "/patients/register", key: "nav.registerPatient", icon: UserPlus },
];

export function getNavKeys(role) {
  if (role === "therapist") {
    return [baseNavKeys[0], therapistNavKeys[0], baseNavKeys[4]];
  }
  return baseNavKeys;
}
