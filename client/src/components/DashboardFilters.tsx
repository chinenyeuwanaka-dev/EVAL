import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { RotateCcw } from "lucide-react";

interface FilterOption {
  value: string;
  label: string;
}

interface DashboardFiltersProps {
  filters: Record<string, { value: string; options: FilterOption[]; label: string }>;
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
  onReset?: () => void;
}

export function DashboardFilters({ filters, values, onChange, onReset }: DashboardFiltersProps) {
  const hasActiveFilter = Object.values(values).some((v) => v && v !== "all" && v !== "");

  return (
    <div className="bg-muted/30 p-4 rounded-lg border space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {Object.entries(filters).map(([key, config]) => (
          <div key={key}>
            <label className="text-sm font-medium mb-1 block">{config.label}</label>
            <Select value={values[key] || ""} onValueChange={(val) => onChange(key, val)}>
              <SelectTrigger data-testid={`select-${key}`}>
                <SelectValue placeholder={`All ${config.label.toLowerCase()}`} />
              </SelectTrigger>
              <SelectContent>
                {config.options.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ))}

        <div className="flex items-end">
          {hasActiveFilter && onReset && (
            <Button variant="outline" onClick={onReset} size="sm" className="w-full gap-2" data-testid="button-reset-filters">
              <RotateCcw className="h-4 w-4" />
              Reset
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
