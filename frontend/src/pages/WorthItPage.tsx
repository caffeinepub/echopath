import { useState } from 'react';
import { useGetMyProfile, useLockFunds, useSaveInstead } from '../hooks/useQueries';
import { ScannedItem } from '../App';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, Lock, TrendingUp, Clock, Trophy, Shield } from 'lucide-react';
import { toast } from 'sonner';

interface WorthItPageProps {
  scannedItem: ScannedItem;
  onBack: () => void;
  onDone: () => void;
}

type FlowState = 'analysis' | 'locked' | 'saved';

export default function WorthItPage({ scannedItem, onBack, onDone }: WorthItPageProps) {
  const { data: profile } = useGetMyProfile();
  const lockFunds = useLockFunds();
  const saveInstead = useSaveInstead();
  const [flowState, setFlowState] = useState<FlowState>('analysis');
  const [showCelebration, setShowCelebration] = useState(false);

  const dailyIncome = profile ? profile.monthlyIncome / 30 : 0;
  const daysDelayed = dailyIncome > 0 ? scannedItem.price / dailyIncome : 0;
  const goalProgress =
    profile && profile.goal.targetAmount > 0
      ? Math.min(100, (profile.savingsBalance / profile.goal.targetAmount) * 100)
      : 0;
  const newGoalProgress =
    profile && profile.goal.targetAmount > 0
      ? Math.min(100, ((profile.savingsBalance + scannedItem.price) / profile.goal.targetAmount) * 100)
      : 0;
  const canAfford = (profile?.spendingBalance ?? 0) >= scannedItem.price;

  const handleBuyIt = async () => {
    if (!canAfford) {
      toast.error("You don't have enough in your spending balance.");
      return;
    }
    try {
      await lockFunds.mutateAsync({
        amount: scannedItem.price,
        itemName: scannedItem.itemName,
      });
      setFlowState('locked');
      toast.success('Funds locked for 24 hours. Your future self will thank you!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to lock funds');
    }
  };

  const handleSaveInstead = async () => {
    if (!canAfford) {
      toast.error("You don't have enough in your spending balance.");
      return;
    }
    try {
      await saveInstead.mutateAsync(scannedItem.price);
      setFlowState('saved');
      setShowCelebration(true);
      toast.success('Amazing! Willpower +1 🏆');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save funds');
    }
  };

  if (flowState === 'locked') {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <header className="px-5 py-4 flex items-center gap-3 border-b border-border bg-card">
          <Button variant="ghost" size="icon" onClick={onDone}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <h1 className="font-semibold text-foreground">Vault Locked</h1>
        </header>
        <main className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center max-w-md mx-auto w-full">
          <div className="w-20 h-20 rounded-full bg-primary/10 border-2 border-primary/20 flex items-center justify-center mb-6">
            <Lock className="w-10 h-10 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-3">Funds Locked!</h2>
          <p className="text-muted-foreground mb-2">
            <span className="font-semibold text-foreground">${scannedItem.price.toFixed(2)}</span> is locked in your vault for 24 hours.
          </p>
          <p className="text-sm text-muted-foreground mb-8">
            If you still want <span className="font-medium">{scannedItem.itemName}</span> tomorrow, you can release the funds. No judgment — just intention.
          </p>
          <div className="bg-primary/5 border border-primary/15 rounded-xl p-4 mb-8 text-left w-full">
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">🛡️ Bodyguard says:</span>{' '}
              "24 hours is all I ask. Most impulse purchases feel less urgent by morning. Trust the process."
            </p>
          </div>
          <Button onClick={onDone} className="w-full" size="lg">
            Back to Dashboard
          </Button>
        </main>
      </div>
    );
  }

  if (flowState === 'saved') {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <header className="px-5 py-4 flex items-center gap-3 border-b border-border bg-card">
          <Button variant="ghost" size="icon" onClick={onDone}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <h1 className="font-semibold text-foreground">Saved!</h1>
        </header>
        <main className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center max-w-md mx-auto w-full">
          <div className={`w-20 h-20 rounded-full bg-amber-500/10 border-2 border-amber-500/20 flex items-center justify-center mb-6 ${showCelebration ? 'animate-bounce' : ''}`}>
            <Trophy className="w-10 h-10 text-amber-500" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-3">Willpower +1! 🎉</h2>
          <p className="text-muted-foreground mb-6">
            <span className="font-semibold text-foreground">${scannedItem.price.toFixed(2)}</span> moved to savings. You're getting closer to your goal!
          </p>

          {profile?.goal.name && (
            <div className="w-full bg-card border border-border rounded-xl p-5 mb-6">
              <div className="flex items-center justify-between mb-3">
                <p className="font-semibold text-foreground text-sm">{profile.goal.name}</p>
                <span className="text-sm font-bold text-primary">{newGoalProgress.toFixed(1)}%</span>
              </div>
              <div className="relative">
                <Progress value={goalProgress} className="h-3 mb-1" />
                <Progress
                  value={newGoalProgress}
                  className="h-3 opacity-50 absolute inset-0"
                />
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                ${(profile.savingsBalance + scannedItem.price).toFixed(2)} of ${profile.goal.targetAmount.toFixed(2)}
              </p>
            </div>
          )}

          <div className="bg-primary/5 border border-primary/15 rounded-xl p-4 mb-8 text-left w-full">
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">🛡️ Bodyguard says:</span>{' '}
              "That's what I'm talking about! Every dollar saved is a vote for your future self. Keep it up!"
            </p>
          </div>
          <Button onClick={onDone} className="w-full" size="lg">
            Back to Dashboard
          </Button>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="px-5 py-4 flex items-center gap-3 border-b border-border bg-card">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="font-semibold text-foreground">Worth It?</h1>
          <p className="text-xs text-muted-foreground">Let's find out together</p>
        </div>
      </header>

      <main className="flex-1 px-5 py-6 max-w-lg mx-auto w-full space-y-5">
        {/* Item Summary */}
        <div className="bg-card border border-border rounded-xl p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Item</p>
              <p className="font-semibold text-foreground text-lg">{scannedItem.itemName}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground mb-1">Price</p>
              <p className="text-3xl font-bold text-foreground">${scannedItem.price.toFixed(2)}</p>
            </div>
          </div>
        </div>

        {/* Worth It Analysis */}
        {dailyIncome > 0 ? (
          <div className="bg-card border border-border rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2 mb-1">
              <Clock className="w-4 h-4 text-primary" />
              <span className="font-semibold text-foreground text-sm">The Real Cost</span>
            </div>
            <div className="text-center py-3">
              <p className="text-5xl font-bold text-foreground mb-1">
                {daysDelayed < 1
                  ? `${(daysDelayed * 24).toFixed(1)}h`
                  : `${daysDelayed.toFixed(1)}d`}
              </p>
              <p className="text-muted-foreground text-sm">
                of work to pay for this
              </p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 text-sm text-muted-foreground">
              Based on your daily income of{' '}
              <span className="font-medium text-foreground">${dailyIncome.toFixed(2)}/day</span>
            </div>

            {profile?.goal.name && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-muted-foreground">Goal: {profile.goal.name}</p>
                  <span className="text-xs font-medium text-primary">
                    {goalProgress.toFixed(1)}% → {newGoalProgress.toFixed(1)}%
                  </span>
                </div>
                <Progress value={goalProgress} className="h-2" />
                <p className="text-xs text-muted-foreground mt-1">
                  Saving this would move you{' '}
                  <span className="font-medium text-foreground">
                    +{(newGoalProgress - goalProgress).toFixed(1)}%
                  </span>{' '}
                  closer to your goal
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-muted/50 border border-border rounded-xl p-4 text-sm text-muted-foreground">
            Set your monthly income in Settings to see the real cost of this purchase.
          </div>
        )}

        {/* Balance Check */}
        {!canAfford && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-4">
            <p className="text-sm text-destructive font-medium">
              Insufficient balance. You have ${(profile?.spendingBalance ?? 0).toFixed(2)} available.
            </p>
          </div>
        )}

        {/* Bodyguard */}
        <div className="bg-primary/5 border border-primary/15 rounded-xl p-4 flex items-start gap-3">
          <Shield className="w-5 h-5 text-primary shrink-0 mt-0.5" />
          <p className="text-sm text-muted-foreground">
            {daysDelayed >= 3
              ? `"${daysDelayed.toFixed(1)} days of work for this? I'm not saying no — I'm saying sleep on it."`
              : daysDelayed >= 1
              ? `"About ${daysDelayed.toFixed(1)} days of work. Is it worth it? Only you know."`
              : '"Quick purchase. Still worth a moment of thought — what does your gut say?"'}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3 pb-6">
          <Button
            onClick={handleSaveInstead}
            disabled={saveInstead.isPending || !canAfford}
            size="lg"
            className="w-full gap-2 py-6 text-base font-semibold"
          >
            {saveInstead.isPending ? (
              <span className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
            ) : (
              <TrendingUp className="w-5 h-5" />
            )}
            Save Instead (+1 Willpower)
          </Button>
          <Button
            onClick={handleBuyIt}
            disabled={lockFunds.isPending || !canAfford}
            variant="outline"
            size="lg"
            className="w-full gap-2 py-6 text-base"
          >
            {lockFunds.isPending ? (
              <span className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            ) : (
              <Lock className="w-5 h-5" />
            )}
            Buy It (24h Vault Lock)
          </Button>
        </div>
      </main>
    </div>
  );
}
