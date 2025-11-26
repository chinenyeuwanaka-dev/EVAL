import { Card, CardContent } from "@/components/ui/card";
import type { ReactNode } from "react";

interface DashboardKpiCardProps {
  label: string;
  value: ReactNode;
  color?: string;
  testId?: string;
}

export function DashboardKpiCard({ label, value, color = "bg-blue-50 dark:bg-blue-900/20", testId }: DashboardKpiCardProps) {
  return (
    <Card className={`${color}`} data-testid={testId || `card-kpi-${label}`}>
      <CardContent className="pt-6 text-center">
        <div className="text-sm font-medium text-muted-foreground">{label}</div>
        <div className="text-2xl font-bold mt-2">{value}</div>
      </CardContent>
    </Card>
  );
}
