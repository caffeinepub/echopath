import { useState, useEffect } from 'react';
import { useGetMyProfile, useUpdateSettings } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Settings, Target, DollarSign } from 'lucide-react';
import { toast } from 'sonner';
import { useInternetIdentity } from '../hooks/useInternetIdentity';

interface SettingsPageProps {
  onBack: () => void;
}

export default function SettingsPage({ onBack }: SettingsPageProps) {
  const { data: profile } = useGetMyProfile();
  const { identity, clear } = useInternetIdentity();
  const updateSettings = useUpdateSettings();

  const [monthlyIncome, setMonthlyIncome] = useState('');
  const [goalName, setGoalName] = useState('');
  const [goalTarget, setGoalTarget] = useState('');

  useEffect(() => {
    if (profile) {
      setMonthlyIncome(profile.monthlyIncome > 0 ? String(profile.monthlyIncome) : '');
      setGoalName(profile.goal.name);
      setGoalTarget(profile.goal.targetAmount > 0 ? String(profile.goal.targetAmount) : '');
    }
  }, [profile]);

  const handleSave = async () => {
    const income = parseFloat(monthlyIncome);
    const target = parseFloat(goalTarget);

    if (!income || income <= 0) {
      toast.error('Please enter a valid monthly income');
      return;
    }
    if (!goalName.trim()) {
      toast.error('Please enter a goal name');
      return;
    }
    if (!target || target <= 0) {
      toast.error('Please enter a valid goal amount');
      return;
    }

    try {
      await updateSettings.mutateAsync({
        monthlyIncome: income,
        goalName: goalName.trim(),
        goalTarget: target,
      });
      toast.success('Settings saved!');
    } catch {
      toast.error('Failed to save settings');
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="px-5 py-4 flex items-center gap-3 border-b border-border bg-card">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="flex items-center gap-2">
          <Settings className="w-4 h-4 text-muted-foreground" />
          <h1 className="font-semibold text-foreground">Settings</h1>
        </div>
      </header>

      <main className="flex-1 px-5 py-6 max-w-lg mx-auto w-full space-y-6">
        {/* Account */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h2 className="font-semibold mb-3 text-sm uppercase tracking-wide text-muted-foreground">
            Account
          </h2>
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Principal ID</p>
            <p className="text-xs font-mono text-foreground bg-muted rounded-lg px-3 py-2 break-all">
              {identity?.getPrincipal().toString() ?? 'Not connected'}
            </p>
          </div>
        </div>

        {/* Financial Settings */}
        <div className="bg-card border border-border rounded-xl p-5 space-y-4">
          <h2 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground">
            Financial Profile
          </h2>

          <div className="space-y-2">
            <Label htmlFor="settingsIncome" className="flex items-center gap-2">
              <DollarSign className="w-3.5 h-3.5" />
              Monthly Income (USD)
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
              <Input
                id="settingsIncome"
                type="number"
                placeholder="3,500"
                value={monthlyIncome}
                onChange={(e) => setMonthlyIncome(e.target.value)}
                className="pl-7"
                min="0"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="settingsGoalName" className="flex items-center gap-2">
              <Target className="w-3.5 h-3.5" />
              Major Goal Name
            </Label>
            <Input
              id="settingsGoalName"
              placeholder="e.g. Emergency Fund, New Laptop"
              value={goalName}
              onChange={(e) => setGoalName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="settingsGoalTarget">Goal Target Amount (USD)</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
              <Input
                id="settingsGoalTarget"
                type="number"
                placeholder="5,000"
                value={goalTarget}
                onChange={(e) => setGoalTarget(e.target.value)}
                className="pl-7"
                min="0"
              />
            </div>
          </div>

          <Button
            onClick={handleSave}
            disabled={updateSettings.isPending}
            className="w-full"
          >
            {updateSettings.isPending ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                Saving…
              </span>
            ) : (
              'Save Settings'
            )}
          </Button>
        </div>

        {/* Sign Out */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h2 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground mb-3">
            Session
          </h2>
          <Button
            variant="outline"
            onClick={clear}
            className="w-full border-destructive/30 text-destructive hover:bg-destructive/5"
          >
            Sign Out
          </Button>
        </div>
      </main>

      {/* Footer */}
      <footer className="px-5 py-4 border-t border-border text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} EchoPath · Built with{' '}
        <span className="text-destructive">♥</span> using{' '}
        <a
          href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname || 'echopath')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}
