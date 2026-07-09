import {
  Smile, Leaf, AlertCircle, BatteryLow, Flame,
  Heart, CloudRain, Zap, Brain, Sun,
} from "lucide-react";

export const EMOTION_TAG_VALUES = [
  "lumtur", "qete", "shqetesuar", "lodhur", "stresuar",
  "mirenjes", "trishtuar", "energjik", "mbingarkuar", "shprese",
];

export const EMOTION_TAGS = [
  { value: "lumtur", icon: Smile, color: "text-yellow-500" },
  { value: "qete", icon: Leaf, color: "text-green-500" },
  { value: "shqetesuar", icon: AlertCircle, color: "text-orange-500" },
  { value: "lodhur", icon: BatteryLow, color: "text-slate-500" },
  { value: "stresuar", icon: Flame, color: "text-red-500" },
  { value: "mirenjes", icon: Heart, color: "text-pink-500" },
  { value: "trishtuar", icon: CloudRain, color: "text-blue-500" },
  { value: "energjik", icon: Zap, color: "text-amber-500" },
  { value: "mbingarkuar", icon: Brain, color: "text-purple-500" },
  { value: "shprese", icon: Sun, color: "text-teal-500" },
];

export const EMOTION_TAG_MAP = Object.fromEntries(
  EMOTION_TAGS.map((tag) => [tag.value, tag])
);

export const HABIT_TYPE_VALUES = ["breathing", "meditation", "sleep", "hydration"];
