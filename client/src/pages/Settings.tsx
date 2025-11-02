import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useState } from "react";

export default function Settings() {
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [autoAnalysis, setAutoAnalysis] = useState(true);
  const [publicDashboard, setPublicDashboard] = useState(false);

  return (
    <div className="p-6 space-y-6 max-w-4xl" data-testid="page-settings">
      <div>
        <h1 className="text-4xl font-semibold" data-testid="text-page-title">Settings</h1>
        <p className="text-muted-foreground mt-2">Customize how the platform works for you—configure alerts, notifications, and analysis preferences.</p>
      </div>

      <Card className="p-6">
        <h2 className="text-2xl font-semibold mb-6">General Settings</h2>
        
        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="org-name">Organization Name</Label>
            <Input 
              id="org-name" 
              defaultValue="Civic Engagement Platform" 
              data-testid="input-org-name"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="contact-email">Contact Email</Label>
            <Input 
              id="contact-email" 
              type="email"
              defaultValue="feedback@council.govt.nz" 
              data-testid="input-contact-email"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="timezone">Timezone</Label>
            <Input 
              id="timezone" 
              defaultValue="Pacific/Auckland" 
              data-testid="input-timezone"
            />
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-2xl font-semibold mb-6">Notifications</h2>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Email Notifications</p>
              <p className="text-sm text-muted-foreground">Receive daily summary of new feedback</p>
            </div>
            <Switch 
              checked={emailNotifications}
              onCheckedChange={setEmailNotifications}
              data-testid="switch-email-notifications"
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Sentiment Alert Threshold</p>
              <p className="text-sm text-muted-foreground">Alert when negative sentiment exceeds 30%</p>
            </div>
            <Switch defaultChecked data-testid="switch-sentiment-alert" />
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-2xl font-semibold mb-6">AI Analysis</h2>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Automatic Analysis</p>
              <p className="text-sm text-muted-foreground">Analyze feedback automatically upon submission</p>
            </div>
            <Switch 
              checked={autoAnalysis}
              onCheckedChange={setAutoAnalysis}
              data-testid="switch-auto-analysis"
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Topic Extraction</p>
              <p className="text-sm text-muted-foreground">Extract topics and entities from feedback text</p>
            </div>
            <Switch defaultChecked data-testid="switch-topic-extraction" />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Anomaly Detection</p>
              <p className="text-sm text-muted-foreground">Flag unusual patterns in feedback</p>
            </div>
            <Switch defaultChecked data-testid="switch-anomaly-detection" />
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-2xl font-semibold mb-6">Privacy & Data</h2>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Public Dashboard</p>
              <p className="text-sm text-muted-foreground">Make anonymized insights publicly accessible</p>
            </div>
            <Switch 
              checked={publicDashboard}
              onCheckedChange={setPublicDashboard}
              data-testid="switch-public-dashboard"
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Data Retention</p>
              <p className="text-sm text-muted-foreground">Current: 24 months</p>
            </div>
            <Button variant="outline" size="sm" data-testid="button-configure-retention">
              Configure
            </Button>
          </div>
        </div>
      </Card>

      <div className="flex justify-end gap-4">
        <Button variant="outline" data-testid="button-cancel">
          Cancel
        </Button>
        <Button data-testid="button-save-settings">
          Save Changes
        </Button>
      </div>
    </div>
  );
}
