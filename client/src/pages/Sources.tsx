import SourcesPanel from "@/components/SourcesPanel";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Plus } from "lucide-react";

export default function Sources() {
  const sourcesData = [
    { id: 1, name: 'Web Form', channelId: 'feedback.council.govt.nz', active: true, totalFeedback: 1234, recentFeedback: 45 },
    { id: 2, name: 'SMS', channelId: '+64 21 123 4567', active: true, totalFeedback: 856, recentFeedback: 23 },
    { id: 3, name: 'WhatsApp', channelId: '+64 21 765 4321', active: true, totalFeedback: 542, recentFeedback: 18 },
    { id: 4, name: 'Social', channelId: '@councilpage', active: false, totalFeedback: 215, recentFeedback: 0 },
  ];

  const performanceData = [
    { source: 'Web', responses: 1234, avgRating: 4.2 },
    { source: 'SMS', responses: 856, avgRating: 3.9 },
    { source: 'WhatsApp', responses: 542, avgRating: 4.1 },
    { source: 'Social', responses: 215, avgRating: 3.7 },
  ];

  return (
    <div className="p-6 space-y-6" data-testid="page-sources">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-semibold" data-testid="text-page-title">Feedback Sources</h1>
          <p className="text-muted-foreground mt-2">Connect with your community where they are—manage channels to ensure every voice can be heard.</p>
        </div>
        <Button data-testid="button-add-source">
          <Plus className="w-4 h-4 mr-2" />
          Add New Source
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <SourcesPanel 
            sources={sourcesData}
            onSourceClick={(id) => console.log('Source clicked:', id)}
          />
        </div>

        <div>
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Quick Stats</h3>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Total Active Sources</p>
                <p className="text-3xl font-bold">3</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Responses</p>
                <p className="text-3xl font-bold">2,847</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Today's Responses</p>
                <p className="text-3xl font-bold">86</p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Source Performance</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={performanceData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
              dataKey="source" 
              stroke="hsl(var(--muted-foreground))"
              style={{ fontSize: '12px' }}
            />
            <YAxis 
              stroke="hsl(var(--muted-foreground))"
              style={{ fontSize: '12px' }}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'hsl(var(--popover))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '6px',
              }}
            />
            <Legend />
            <Bar dataKey="responses" fill="hsl(var(--primary))" name="Responses" />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Integration Guide</h3>
        <div className="space-y-3 text-sm">
          <div>
            <p className="font-medium">SMS Integration (Twilio)</p>
            <p className="text-muted-foreground">Configure webhook: https://api.feedback.govt.nz/sms/webhook</p>
          </div>
          <div>
            <p className="font-medium">WhatsApp Business</p>
            <p className="text-muted-foreground">Connect via WhatsApp Business API with automated response flows</p>
          </div>
          <div>
            <p className="font-medium">Web Form Embed</p>
            <p className="text-muted-foreground">Copy embed code to add feedback form to any webpage</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
