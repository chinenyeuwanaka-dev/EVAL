import { Button } from "@/components/ui/button";
import { Calendar } from "lucide-react";

export type DateRangePreset = "7d" | "30d" | "90d" | "all";

interface DateRangeFilterProps {
  value: DateRangePreset;
  onChange: (value: DateRangePreset) => void;
  disabled?: boolean;
}

export interface DateRange {
  periodStart?: string;
  periodEnd?: string;
}

export function getDateRangeFromPreset(preset: DateRangePreset): DateRange {
  const now = new Date();
  const periodEnd = now.toISOString();

  switch (preset) {
    case "7d": {
      const start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      return { periodStart: start.toISOString(), periodEnd };
    }
    case "30d": {
      const start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      return { periodStart: start.toISOString(), periodEnd };
    }
    case "90d": {
      const start = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      return { periodStart: start.toISOString(), periodEnd };
    }
    case "all":
    default:
      return {};
  }
}

export function getDateRangeLabel(preset: DateRangePreset): string {
  switch (preset) {
    case "7d":
      return "Last 7 days";
    case "30d":
      return "Last 30 days";
    case "90d":
      return "Last 90 days";
    case "all":
      return "All time";
  }
}

export default function DateRangeFilter({ value, onChange, disabled = false }: DateRangeFilterProps) {
  const options: DateRangePreset[] = ["7d", "30d", "90d", "all"];

  return (
    <div className="flex items-center gap-2 flex-wrap" data-testid="filter-date-range">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Calendar className="w-4 h-4" />
        <span>Time Period:</span>
      </div>
      <div className="flex gap-1">
        {options.map((option) => (
          <Button
            key={option}
            variant={value === option ? "default" : "outline"}
            size="sm"
            onClick={() => onChange(option)}
            disabled={disabled}
            data-testid={`button-filter-${option}`}
            className={value === option ? "" : "no-default-active-elevate"}
          >
            {getDateRangeLabel(option)}
          </Button>
        ))}
      </div>
    </div>
  );
}
