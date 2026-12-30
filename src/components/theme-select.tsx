"use client";

import { useSyncExternalStore } from "react";
import { Sun, Moon, Monitor } from "lucide-react";
import { useTheme } from "next-themes";
import { DropdownMenu } from "./ui/dropdown-menu";

const subscribe = () => () => {};

export function ThemeSelect() {
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const { theme, setTheme } = useTheme();
  return (
    <DropdownMenu
      label="Color theme"
      icon={
        theme === "dark" && hydrated ? <Moon size={16} /> : <Sun size={16} />
      }
      iconOnly
      align="end"
      disabled={!hydrated}
      items={[
        {
          id: "system",
          label: "System",
          icon: <Monitor size={16} />,
          selected: theme === "system",
          onSelect: () => setTheme("system"),
        },
        {
          id: "light",
          label: "Light",
          icon: <Sun size={16} />,
          selected: theme === "light",
          onSelect: () => setTheme("light"),
        },
        {
          id: "dark",
          label: "Dark",
          icon: <Moon size={16} />,
          selected: theme === "dark",
          onSelect: () => setTheme("dark"),
        },
      ]}
    />
  );
}
