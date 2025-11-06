interface ScreenReaderAnnouncementProps {
  message: string;
  politeness?: "polite" | "assertive";
}

export default function ScreenReaderAnnouncement({ 
  message, 
  politeness = "polite" 
}: ScreenReaderAnnouncementProps) {
  if (!message) return null;
  
  return (
    <div
      role="status"
      aria-live={politeness}
      aria-atomic="true"
      className="sr-only"
    >
      {message}
    </div>
  );
}
