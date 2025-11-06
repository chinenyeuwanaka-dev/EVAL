import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { MessageSquare, BarChart3, Database, Vote, X } from "lucide-react";
import { Link } from "wouter";

interface TourStep {
  title: string;
  description: string;
  icon: React.ElementType;
  action?: {
    label: string;
    href: string;
  };
}

const tourSteps: TourStep[] = [
  {
    title: "Welcome to EVAL!",
    description: "Let's take a quick tour to show you how to make the most of this platform. You can skip this tour anytime or press Esc.",
    icon: Vote,
  },
  {
    title: "Submit Policy Issues",
    description: "Share your concerns, ideas, or feedback about community services. Your input is analyzed with AI to identify sentiment and topics.",
    icon: MessageSquare,
    action: {
      label: "Go to Submission",
      href: "/submit",
    },
  },
  {
    title: "Explore Insights (M&E Metrics)",
    description: "View real-time performance indicators tracking engagement, efficiency, and resolution quality. Download evaluation reports and upload policy documents.",
    icon: BarChart3,
    action: {
      label: "View M&E Metrics",
      href: "/me-metrics",
    },
  },
  {
    title: "Manage Feedback Sources",
    description: "Configure and monitor feedback channels including web forms, SMS, WhatsApp, and social media platforms.",
    icon: Database,
    action: {
      label: "View Sources",
      href: "/sources",
    },
  },
  {
    title: "Proposals & Voting",
    description: "Participate in deliberative democracy by creating proposals, mapping arguments, and voting on community initiatives across different sectors.",
    icon: Vote,
    action: {
      label: "View Proposals",
      href: "/proposals",
    },
  },
];

export default function GuidedTour() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const tourCompleted = localStorage.getItem("tour_completed");
    if (!tourCompleted) {
      setTimeout(() => setIsOpen(true), 1000);
    }

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        handleSkip();
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isOpen]);

  const handleNext = () => {
    if (currentStep < tourSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    localStorage.setItem("tour_completed", "true");
    setIsOpen(false);
    setCurrentStep(0);
  };

  const handleComplete = () => {
    localStorage.setItem("tour_completed", "true");
    setIsOpen(false);
    setCurrentStep(0);
  };

  const currentTourStep = tourSteps[currentStep];
  const Icon = currentTourStep.icon;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleSkip()}>
      <DialogContent 
        className="sm:max-w-[500px]"
        data-testid="dialog-guided-tour"
        onEscapeKeyDown={handleSkip}
      >
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-4 top-4"
          onClick={handleSkip}
          data-testid="button-close-tour"
          aria-label="Close guided tour"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </Button>

        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-primary/10 rounded-lg">
              <Icon className="w-8 h-8 text-primary" />
            </div>
            <div className="flex-1">
              <DialogTitle data-testid="text-tour-title">{currentTourStep.title}</DialogTitle>
              <p className="text-xs text-muted-foreground">
                Step {currentStep + 1} of {tourSteps.length}
              </p>
            </div>
          </div>
          <DialogDescription className="text-base pt-2" data-testid="text-tour-description">
            {currentTourStep.description}
          </DialogDescription>
        </DialogHeader>

        {currentTourStep.action && (
          <div className="py-4">
            <Link href={currentTourStep.action.href}>
              <Button 
                variant="outline" 
                className="w-full" 
                onClick={handleComplete}
                data-testid="button-tour-action"
              >
                {currentTourStep.action.label}
              </Button>
            </Link>
          </div>
        )}

        <div className="flex justify-center gap-2 py-2" role="progressbar" aria-valuenow={currentStep + 1} aria-valuemin={1} aria-valuemax={tourSteps.length} aria-label="Tour progress">
          {tourSteps.map((_, index) => (
            <div
              key={index}
              className={`h-2 rounded-full transition-all ${
                index === currentStep
                  ? "w-8 bg-primary"
                  : "w-2 bg-muted"
              }`}
              data-testid={`tour-indicator-${index}`}
              aria-hidden="true"
            />
          ))}
        </div>

        <DialogFooter className="flex-row justify-between gap-2 sm:justify-between">
          <Button
            variant="ghost"
            onClick={handleSkip}
            data-testid="button-skip-tour"
          >
            Skip Tour
          </Button>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={currentStep === 0}
              data-testid="button-back-tour"
            >
              Back
            </Button>
            <Button
              onClick={handleNext}
              data-testid="button-next-tour"
            >
              {currentStep === tourSteps.length - 1 ? "Finish" : "Next"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
