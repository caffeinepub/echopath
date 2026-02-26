import { useState, useEffect } from 'react';
import { useGetMyProfile, useReleaseLock, useAddFunds, VaultLock } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { AppPage } from '../App';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import {
  Shield,
  ScanLine,
  Trophy,
  TrendingUp,
  Lock,
  Unlock,
  Settings,
  LogOut,
  Plus,
} from 'lucide-react';
import { toast } from 'sonner';

interface DashboardPageProps {
  onNavigate: (page: AppPage) => void;
  onScanNow: () => void;
}

function CountdownTimer({ unlockAt }: { unlockAt: bigint }) {
  const [remaining, setRemaining] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);

  useEffect(() => {
    const update = () => {
      const now = Date.now() * 1_000_000; // ms to ns
      const unlockNs = Number(unlockAt);
      const diffNs = unlockNs - now;
      if (diffNs <= 0) {
        setRemaining('Ready to release');
        setIsUnlocked(true);
        return;
      }
      const diffMs = diffNs / 1_000_000;
      const hours = Math.floor(diffMs / 3_600_000);
      const minutes = Math.floor((diffMs % 3_600_000) / 60_000);
      const seconds = Math.floor((diffMs % 60_000) / 1_000);
      setRemaining(
        `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
      );
      setIsUnlocked(false);
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [unlockAt]);

  return (
    <span className={isUnlocked ? 'text-success font-semibold' : 'font-mono text-sm'}>
      {remaining}
    </span>
  );
}

function VaultLockCard({ lock }: { lock: VaultLock }) {
  const releaseLock = useReleaseLock();
  const [isUnlocked, setIsUnlocked] = useState(false);

  useEffect(() => {
    const check = () => {
      const now = Date.now() * 1_000_000;
      setIsUnlocked(Number(lock.unlockAt) <= now);
    };
    check();
    const interval = setInterval(check, 1000);
    return () => clearInterval(interval);
  }, [lock.unlockAt]);

  const handleRelease = async () => {
    try {
      await releaseLock.mutateAsync(lock.id);
      toast.success(`$${lock.amount.toFixed(2)} released back to your balance!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to release funds');
    }
  };

  if (lock.released) return null;

  return (
    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg border border-border">
      <div className="flex items-center gap-3">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isUnlocked ? 'bg-success/10 text-success' : 'bg-primary/10 text-primary'}`}>
          {isUnlocked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
        </div>
        <div>
          <p className="text-sm font-medium text-foreground">{lock.itemName || 'Locked Item'}</p>
          <p className="text-xs text-muted-foreground">${lock.amount.toFixed(2)}</p>
        </div>
      </div>
      <div className="text-right">
        {isUnlocked ? (
          <Button
            size="sm"
            onClick={handleRelease}
            disabled={releaseLock.isPending}
            className="text-xs h-7"
          >
            {releaseLock.isPending ? (
              <span className="w-3 h-3 border border-primary-foreground border-t-transparent rounded-full animate-spin" />
            ) : (
              'Release'
            )}
          </Button>
        ) : (
          <CountdownTimer unlockAt={lock.unlockAt} />
        )}
      </div>
    </div>
  );
}

export default function DashboardPage({ onNavigate, onScanNow }: DashboardPageProps) {
  const { data: profile } = useGetMyProfile();
  const { clear } = useInternetIdentity();
  const addFunds = useAddFunds();

  const activeLocks = (profile?.vaultLocks ?? []).filter((l) => !l.released);
  const totalLocked = activeLocks.reduce((sum, l) => sum + l.amount, 0);
  const goalProgress =
    profile && profile.goal.targetAmount > 0
      ? Math.min(100, (profile.savingsBalance / profile.goal.targetAmount) * 100)
      : 0;
  const dailyIncome = profile ? profile.monthlyIncome / 30 : 0;

  const handleAddFunds = async () => {
    try {
      await addFunds.mutateAsync(500);
      toast.success('$500 added to your spending balance!');
    } catch {
      toast.error('Failed to add funds');
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="px-5 py-4 flex items-center justify-between border-b border-border bg-card">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Shield className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-bold text-lg text-foreground">EchoPath</span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onNavigate('settings')}
            className="text-muted-foreground hover:text-foreground"
          >
            <Settings className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={clear}
            className="text-muted-foreground hover:text-foreground"
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </header>

      <main className="flex-1 px-5 py-6 space-y-5 max-w-lg mx-auto w-full">
        {/* Bodyguard greeting */}
        <div className="flex items-start gap-3 bg-primary/5 border border-primary/15 rounded-xl p-4">
          <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 shrink-0 overflow-hidden">
            <img
              src="/assets/generated/bodyguard-avatar.dim_128x128.png"
              alt="Bodyguard"
              className="w-full h-full object-cover"
              onError={(e) => {
                const el = e.target as HTMLImageElement;
                el.style.display = 'none';
                el.parentElement!.innerHTML = '<div class="w-full h-full flex items-center justify-center"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-primary"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg></div>';
              }}
            />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">Your Bodyguard says:</p>
            <p className="text-sm text-muted-foreground mt-0.5">
              {activeLocks.length > 0
                ? `You have ${activeLocks.length} item${activeLocks.length > 1 ? 's' : ''} in the vault. The cooling-off period is doing its job. 💪`
                : "Ready to protect your wallet. Scan something before you buy it!"}
            </p>
          </div>
        </div>

        {/* Willpower Score */}
        <div className="bg-card border border-border rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              <span className="font-semibold text-foreground">Willpower Score</span>
            </div>
            <Badge variant="secondary" className="text-lg font-bold px-3 py-1">
              {Number(profile?.willpowerScore ?? 0)}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            {Number(profile?.willpowerScore ?? 0) === 0
              ? 'Save instead of spending to earn your first point!'
              : `You've resisted ${Number(profile?.willpowerScore ?? 0)} impulse purchase${Number(profile?.willpowerScore ?? 0) !== 1 ? 's' : ''}. Impressive!`}
          </p>
        </div>

        {/* Balances */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-card border border-border rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-success" />
              <span className="text-xs text-muted-foreground font-medium">Savings</span>
            </div>
            <p className="text-xl font-bold text-foreground">
              ${(profile?.savingsBalance ?? 0).toFixed(2)}
            </p>
          </div>
          <div className="bg-card border border-border rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <DollarSignIcon className="w-4 h-4 text-primary" />
              <span className="text-xs text-muted-foreground font-medium">Spending</span>
            </div>
            <p className="text-xl font-bold text-foreground">
              ${(profile?.spendingBalance ?? 0).toFixed(2)}
            </p>
          </div>
        </div>

        {/* Goal Progress */}
        {profile?.goal.name && (
          <div className="bg-card border border-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="font-semibold text-foreground text-sm">{profile.goal.name}</p>
                <p className="text-xs text-muted-foreground">
                  ${profile.savingsBalance.toFixed(2)} of ${profile.goal.targetAmount.toFixed(2)}
                </p>
              </div>
              <span className="text-sm font-bold text-primary">{goalProgress.toFixed(1)}%</span>
            </div>
            <Progress value={goalProgress} className="h-2" />
            {dailyIncome > 0 && (
              <p className="text-xs text-muted-foreground mt-2">
                At your current savings rate, you're making progress every day.
              </p>
            )}
          </div>
        )}

        {/* Active Vault Locks */}
        {activeLocks.length > 0 && (
          <div className="bg-card border border-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-primary" />
                <span className="font-semibold text-foreground text-sm">Vault Locks</span>
              </div>
              <span className="text-xs text-muted-foreground">${totalLocked.toFixed(2)} locked</span>
            </div>
            <div className="space-y-2">
              {activeLocks.map((lock) => (
                <VaultLockCard key={String(lock.id)} lock={lock} />
              ))}
            </div>
          </div>
        )}

        {/* Add Funds (demo) */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleAddFunds}
            disabled={addFunds.isPending}
            className="text-xs gap-1"
          >
            <Plus className="w-3 h-3" />
            Add $500 (Demo)
          </Button>
          <span className="text-xs text-muted-foreground">Add demo funds to test the app</span>
        </div>

        {/* Scan CTA */}
        <Button
          onClick={onScanNow}
          size="lg"
          className="w-full py-6 text-base font-semibold rounded-xl shadow-md gap-2"
        >
          <ScanLine className="w-5 h-5" />
          Scan Now
        </Button>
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

function DollarSignIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <line x1="12" y1="1" x2="12" y2="23" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  );
}
