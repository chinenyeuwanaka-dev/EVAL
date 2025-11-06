import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LucideIcon } from "lucide-react";
import { Link } from "wouter";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  primaryAction?: {
    label: string;
    href: string;
  };
  secondaryAction?: {
    label: string;
    href: string;
  };
  iconColor?: string;
}

export default function EmptyState({
  icon: Icon,
  title,
  description,
  primaryAction,
  secondaryAction,
  iconColor = "text-muted-foreground",
}: EmptyStateProps) {
  return (
    <Card className="border-dashed" data-testid="card-empty-state">
      <CardContent className="flex flex-col items-center justify-center py-16 px-6">
        <div className={`w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4 ${iconColor}`}>
          <Icon className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-semibold mb-2 text-center" data-testid="text-empty-title">
          {title}
        </h3>
        <p className="text-muted-foreground text-center max-w-md mb-6" data-testid="text-empty-description">
          {description}
        </p>
        {(primaryAction || secondaryAction) && (
          <div className="flex flex-col sm:flex-row gap-3">
            {primaryAction && (
              <Button asChild data-testid="button-empty-primary">
                <Link href={primaryAction.href}>
                  {primaryAction.label}
                </Link>
              </Button>
            )}
            {secondaryAction && (
              <Button asChild variant="outline" data-testid="button-empty-secondary">
                <Link href={secondaryAction.href}>
                  {secondaryAction.label}
                </Link>
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
