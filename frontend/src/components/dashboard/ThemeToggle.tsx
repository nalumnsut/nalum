import { Monitor, Moon, Sun } from "lucide-react";
import { DashboardTheme, useDashboardTheme } from "@/hooks/useDashboardTheme";
import { cn } from "@/lib/utils";

const OPTIONS: { value: DashboardTheme; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

/** Light / Dark / System as a compact segmented control. */
export const ThemeToggle = ({ className, showLabels = false }: { className?: string; showLabels?: boolean }) => {
  const { theme, setTheme } = useDashboardTheme();
  return (
    <div role="radiogroup" aria-label="Appearance" className={cn("segmented h-9", className)}>
      {OPTIONS.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={theme === value}
          aria-label={label}
          title={label}
          onClick={() => setTheme(value)}
          className={cn(
            "!h-7 flex-1",
            showLabels ? "px-3" : "!px-2.5",
            theme === value && "is-on"
          )}
        >
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          {showLabels && label}
        </button>
      ))}
    </div>
  );
};

export default ThemeToggle;
