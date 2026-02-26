import { useState } from 'react';
import { useCompleteOnboarding } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Shield, Target, DollarSign, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

export default function OnboardingPage() {
  const [step, setStep] = useState(1);
  const [monthlyIncome, setMonthlyIncome] = useState('');
  const [goalName, setGoalName] = useState('');
  const [goalTarget, setGoalTarget] = useState('');

  const completeOnboarding = useCompleteOnboarding();

  const handleSubmit = async () => {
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
      await completeOnboarding.mutateAsync({
        monthlyIncome: income,
        goalName: goalName.trim(),
        goalTarget: target,
      });
      toast.success('Welcome to EchoPath! Your bodyguard is ready.');
    } catch {
      toast.error('Something went wrong. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-10">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
            <Shield className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-bold text-2xl text-foreground">EchoPath</span>
        </div>

        {/* Progress */}
        <div className="flex gap-2 mb-8">
          {[1, 2].map((s) => (
            <div
              key={s}
              className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                s <= step ? 'bg-primary' : 'bg-border'
              }`}
            />
          ))}
        </div>

        {step === 1 && (
          <div className="space-y-6">
            <div>
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-4">
                <DollarSign className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-bold text-foreground mb-2">What's your monthly income?</h1>
              <p className="text-muted-foreground text-sm">
                Your bodyguard uses this to calculate how many days of work each purchase really costs.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="income">Monthly Income (USD)</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                <Input
                  id="income"
                  type="number"
                  placeholder="3,500"
                  value={monthlyIncome}
                  onChange={(e) => setMonthlyIncome(e.target.value)}
                  className="pl-7"
                  min="0"
                />
              </div>
            </div>
            <Button
              onClick={() => {
                if (!monthlyIncome || parseFloat(monthlyIncome) <= 0) {
                  toast.error('Please enter a valid monthly income');
                  return;
                }
                setStep(2);
              }}
              className="w-full"
              size="lg"
            >
              Next <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div>
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-4">
                <Target className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-bold text-foreground mb-2">What's your major goal?</h1>
              <p className="text-muted-foreground text-sm">
                Every time you save instead of spend, you'll see exactly how much closer you are to this.
              </p>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="goalName">Goal Name</Label>
                <Input
                  id="goalName"
                  placeholder="e.g. Emergency Fund, New Laptop, Vacation"
                  value={goalName}
                  onChange={(e) => setGoalName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="goalTarget">Target Amount (USD)</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                  <Input
                    id="goalTarget"
                    type="number"
                    placeholder="5,000"
                    value={goalTarget}
                    onChange={(e) => setGoalTarget(e.target.value)}
                    className="pl-7"
                    min="0"
                  />
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(1)} className="flex-1" size="lg">
                Back
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={completeOnboarding.isPending}
                className="flex-1"
                size="lg"
              >
                {completeOnboarding.isPending ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                    Saving…
                  </span>
                ) : (
                  "Let's Go!"
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
