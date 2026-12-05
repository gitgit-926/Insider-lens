import {
  Bell,
  Database,
  Lock,
  Palette,
  RotateCcw,
  ServerCog,
  ShieldCheck,
  Sliders,
  User,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { useAuth } from '@/context/AuthContext';
import { useWorkbench } from '@/context/WorkbenchContext';
import type { AppSettingsState } from '@/types';

export function SettingsPage() {
  const { user } = useAuth();
  const { settings, updateSettings, resetSessionEdits } = useWorkbench();

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* User Profile Settings */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-primary" />
              <div>
                <CardTitle>User Profile Settings</CardTitle>
                <CardDescription>
                  Active local session identity (Supabase Authentication pending integration)
                </CardDescription>
              </div>
            </div>
            <Badge variant="muted">Local Session</Badge>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="grid grid-cols-1 gap-3 rounded-md border border-border bg-secondary/50 p-3 sm:grid-cols-2">
              <div>
                <p className="text-[11px] font-medium text-muted-foreground">Display Name</p>
                <p className="mt-0.5 font-medium text-foreground">
                  {user?.displayName ?? 'Security Analyst'}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-muted-foreground">Email Address</p>
                <p className="mt-0.5 font-mono text-foreground">{user?.email ?? '—'}</p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-muted-foreground">Role Label</p>
                <p className="mt-0.5 text-foreground">
                  {user?.roleLabel ?? 'Security Operations Analyst'}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-muted-foreground">Identity Provider</p>
                <p className="mt-0.5 font-mono text-muted-foreground">
                  Planned: Supabase Auth
                </p>
              </div>
            </div>

            <div className="rounded-md border border-border bg-secondary/40 p-3 text-[11px] text-muted-foreground">
              User role claims, multi-factor policies, and profile persistence will connect to
              Supabase Authentication and the <span className="font-mono">profiles</span> table once
              backend integration is completed.
            </div>
          </CardContent>
        </Card>

        {/* Application & Theme Preferences */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-primary" />
              <div>
                <CardTitle>Theme &amp; Application Preferences</CardTitle>
                <CardDescription>Display surface, table density, and timestamp formatting</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-foreground">Theme Preference</p>
                <p className="text-[11px] text-muted-foreground">
                  Warm Neutral (#F6F4EE) is the default enterprise palette
                </p>
              </div>
              <Select
                value={settings.theme}
                onValueChange={(val) =>
                  updateSettings((prev) => ({
                    ...prev,
                    theme: val as AppSettingsState['theme'],
                  }))
                }
              >
                <SelectTrigger className="w-44">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">Warm Neutral (Default)</SelectItem>
                  <SelectItem value="dark">Low-Glare Charcoal</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Separator />

            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-foreground">Compact Data Tables</p>
                <p className="text-[11px] text-muted-foreground">
                  Tighter row padding for alert and evidence tables
                </p>
              </div>
              <Switch
                checked={settings.compactTables}
                onCheckedChange={(checked) =>
                  updateSettings((prev) => ({ ...prev, compactTables: checked }))
                }
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-foreground">Timestamp Standard</p>
                <p className="text-[11px] text-muted-foreground">
                  UTC recommended for cross-workstation correlation
                </p>
              </div>
              <Select
                value={settings.timezoneDisplay}
                onValueChange={(val) =>
                  updateSettings((prev) => ({
                    ...prev,
                    timezoneDisplay: val as AppSettingsState['timezoneDisplay'],
                  }))
                }
              >
                <SelectTrigger className="w-44">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="UTC">UTC (ISO)</SelectItem>
                  <SelectItem value="Local">Local Browser</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Separator />

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <Sliders className="h-3.5 w-3.5" />
                <span>Restore initial demonstration triage state</span>
              </div>
              <Button variant="outline" size="sm" onClick={resetSessionEdits}>
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Session Edits
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Notification Preferences */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-primary" />
              <div>
                <CardTitle>Notification Preferences</CardTitle>
                <CardDescription>Local analyst notification rules</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3.5 text-xs">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-foreground">Critical Severity Priority Highlight</p>
                <p className="text-[11px] text-muted-foreground">
                  Pin critical alerts in the top notification queue
                </p>
              </div>
              <Switch
                checked={settings.notifications.criticalImmediate}
                onCheckedChange={(checked) =>
                  updateSettings((prev) => ({
                    ...prev,
                    notifications: { ...prev.notifications, criticalImmediate: checked },
                  }))
                }
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-foreground">High Severity Digest</p>
                <p className="text-[11px] text-muted-foreground">
                  Include high-severity behavioural deviations in shift digests
                </p>
              </div>
              <Switch
                checked={settings.notifications.highThresholdDigest}
                onCheckedChange={(checked) =>
                  updateSettings((prev) => ({
                    ...prev,
                    notifications: { ...prev.notifications, highThresholdDigest: checked },
                  }))
                }
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-foreground">Temporal Sequence Escalation</p>
                <p className="text-[11px] text-muted-foreground">
                  Alert when multi-event correlation exceeds individual thresholds
                </p>
              </div>
              <Switch
                checked={settings.notifications.temporalSequenceEscalation}
                onCheckedChange={(checked) =>
                  updateSettings((prev) => ({
                    ...prev,
                    notifications: { ...prev.notifications, temporalSequenceEscalation: checked },
                  }))
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* Security Settings */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-primary" />
              <div>
                <CardTitle>Security Settings</CardTitle>
                <CardDescription>Audit safeguards and secret isolation policy</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3.5 text-xs">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-foreground">Require Justification on Benign Close</p>
                <p className="text-[11px] text-muted-foreground">
                  Encourage ticket or contextual reference before closing investigations
                </p>
              </div>
              <Switch
                checked={settings.security.requireReasonOnDismiss}
                onCheckedChange={(checked) =>
                  updateSettings((prev) => ({
                    ...prev,
                    security: { ...prev.security, requireReasonOnDismiss: checked },
                  }))
                }
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-foreground">Evidence Audit Integrity</p>
                <p className="text-[11px] text-muted-foreground">
                  Planned Row Level Security rules restrict modification of raw activity records
                </p>
              </div>
              <Switch
                checked={settings.security.strictEvidenceAuditLog}
                onCheckedChange={(checked) =>
                  updateSettings((prev) => ({
                    ...prev,
                    security: { ...prev.security, strictEvidenceAuditLog: checked },
                  }))
                }
              />
            </div>
            <div className="flex items-start gap-2 rounded border border-status-success/30 bg-status-success/5 p-2.5 text-[11px] text-muted-foreground">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-status-success" />
              <span>
                No environment variables, database passwords, or Supabase service-role keys are
                exposed in client-side code.
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Dataset Placeholder */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-primary" />
              <div>
                <CardTitle>CERT Dataset Configuration</CardTitle>
                <CardDescription>Target schema alignment for future ML preprocessing</CardDescription>
              </div>
            </div>
            <Badge variant="muted">Not Connected</Badge>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex items-center justify-between gap-4">
              <span className="font-medium text-foreground">Target CERT Release</span>
              <Select
                value={settings.dataset.targetCorpus}
                onValueChange={(val) =>
                  updateSettings((prev) => ({
                    ...prev,
                    dataset: {
                      ...prev.dataset,
                      targetCorpus: val as AppSettingsState['dataset']['targetCorpus'],
                    },
                  }))
                }
              >
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CERT r4.2">CERT r4.2</SelectItem>
                  <SelectItem value="CERT r5.2">CERT r5.2</SelectItem>
                  <SelectItem value="CERT r6.2">CERT r6.2</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="rounded-md border border-border bg-secondary/50 p-3 font-mono text-[11px] text-muted-foreground">
              <p className="font-semibold text-foreground">Expected Input Tables:</p>
              <p className="mt-1">logon.csv · file.csv · device.csv · email.csv · http.csv · psychometric.csv</p>
            </div>
          </CardContent>
        </Card>

        {/* Future Supabase Connection Status */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <ServerCog className="h-4 w-4 text-primary" />
              <div>
                <CardTitle>Future Supabase &amp; FastAPI Connection</CardTitle>
                <CardDescription>Integration readiness status (credentials isolated server-side)</CardDescription>
              </div>
            </div>
            <Badge variant="muted">Not Configured</Badge>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between rounded border border-border bg-secondary/50 px-3 py-2">
              <span className="text-muted-foreground">FastAPI Service Status</span>
              <span className="font-mono text-[11px] text-foreground">Offline (Starter Ready)</span>
            </div>
            <div className="flex items-center justify-between rounded border border-border bg-secondary/50 px-3 py-2">
              <span className="text-muted-foreground">Supabase PostgreSQL &amp; RLS</span>
              <span className="font-mono text-[11px] text-status-warning">Pending Provisioning</span>
            </div>
            <div className="flex items-center justify-between rounded border border-border bg-secondary/50 px-3 py-2">
              <span className="text-muted-foreground">Supabase Authentication</span>
              <span className="font-mono text-[11px] text-status-warning">Pending Provisioning</span>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Configuration templates reside in root <span className="font-mono">.env.example</span>.
              Actual project URLs and keys are intentionally omitted from the frontend bundle.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
