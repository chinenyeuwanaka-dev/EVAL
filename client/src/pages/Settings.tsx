import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { useRole, roleDescriptions, type UserRole } from "@/lib/roleContext";

export default function Settings() {
  const { role, setRole } = useRole();
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [autoAnalysis, setAutoAnalysis] = useState(true);
  const [publicDashboard, setPublicDashboard] = useState(false);

  return (
    <div className="p-6 space-y-6 max-w-4xl" data-testid="page-settings">
      <div>
        <h1 className="text-4xl font-semibold" data-testid="text-page-title">Settings</h1>
        <p className="text-muted-foreground mt-2">Customize how the platform works for you—configure alerts, notifications, and analysis preferences.</p>
      </div>

      <Card className="p-6 border-l-4 border-l-blue-500">
        <h2 className="text-2xl font-semibold mb-6">User Role & Persona</h2>
        <p className="text-sm text-muted-foreground mb-4">Select your role to customize navigation and features</p>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="user-role">Your Role</Label>
            <Select value={role} onValueChange={(value) => setRole(value as UserRole)}>
              <SelectTrigger id="user-role" data-testid="select-user-role">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="citizen">Citizen</SelectItem>
                <SelectItem value="senator">Senator</SelectItem>
                <SelectItem value="councillor">Councillor</SelectItem>
                <SelectItem value="donor">Donor</SelectItem>
                <SelectItem value="partner">Partner</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="p-3 bg-muted/50 rounded-lg">
            <p className="text-sm font-medium mb-2">{roleDescriptions[role as UserRole]?.name}</p>
            <p className="text-xs text-muted-foreground">{roleDescriptions[role as UserRole]?.description}</p>
          </div>
          
          <div className="pt-2">
            <p className="text-xs font-medium text-muted-foreground mb-2">Available Dashboards:</p>
            <div className="flex flex-wrap gap-2">
              {role === "citizen" && (
                <>
                  <Badge variant="secondary">Submit Feedback</Badge>
                  <Badge variant="secondary">View Proposals</Badge>
                  <Badge variant="secondary">My Community</Badge>
                </>
              )}
              {role === "senator" && (
                <>
                  <Badge variant="secondary">Senator Dashboard</Badge>
                  <Badge variant="secondary">Insights</Badge>
                  <Badge variant="secondary">M&E Metrics</Badge>
                  <Badge variant="secondary">Proposals</Badge>
                </>
              )}
              {role === "councillor" && (
                <>
                  <Badge variant="secondary">Issue Board</Badge>
                  <Badge variant="secondary">Community Issues</Badge>
                  <Badge variant="secondary">Insights</Badge>
                </>
              )}
              {role === "donor" && (
                <>
                  <Badge variant="secondary">Donor Dashboard</Badge>
                  <Badge variant="secondary">M&E Metrics</Badge>
                  <Badge variant="secondary">Program Insights</Badge>
                </>
              )}
              {role === "partner" && (
                <>
                  <Badge variant="secondary">Partner Hub</Badge>
                  <Badge variant="secondary">Proposals</Badge>
                  <Badge variant="secondary">Shared Insights</Badge>
                  <Badge variant="secondary">M&E Metrics</Badge>
                </>
              )}
              {role === "admin" && (
                <>
                  <Badge>Dashboard</Badge>
                  <Badge>Community Feedback</Badge>
                  <Badge>M&E Survey</Badge>
                  <Badge>Proposals</Badge>
                  <Badge>Councillor Board</Badge>
                  <Badge>Senator Dashboard</Badge>
                  <Badge>Donor Dashboard</Badge>
                  <Badge>Insights</Badge>
                  <Badge>M&E Metrics</Badge>
                  <Badge>Feedback Sources</Badge>
                </>
              )}
            </div>
          </div>
        </div>
      </Card>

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
