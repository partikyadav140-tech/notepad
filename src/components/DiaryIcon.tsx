import React from "react";
import {
  BookOpen,
  Feather,
  Sun,
  Moon,
  Compass,
  Heart,
  Sparkles,
  Briefcase,
} from "lucide-react";

export function DiaryIcon({
  name,
  className = "w-4 h-4",
  style,
}: {
  name: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  switch (name) {
    case "feather":
      return <Feather className={className} style={style} />;
    case "sun":
      return <Sun className={className} style={style} />;
    case "moon":
      return <Moon className={className} style={style} />;
    case "compass":
      return <Compass className={className} style={style} />;
    case "heart":
      return <Heart className={className} style={style} />;
    case "sparkles":
      return <Sparkles className={className} style={style} />;
    case "briefcase":
      return <Briefcase className={className} style={style} />;
    default:
      return <BookOpen className={className} style={style} />;
  }
}
