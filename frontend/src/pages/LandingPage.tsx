import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Shield, TrendingUp, Lock, Zap } from 'lucide-react';

export default function LandingPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="px-6 py-5 flex items-center justify-between border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Shield className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-bold text-xl text-foreground tracking-tight">EchoPath</span>
        </div>
        <Button
          onClick={login}
          disabled={isLoggingIn}
          variant="outline"
          size="sm"
          className="border-primary text-primary hover:bg-primary hover:text-primary-foreground"
        >
          {isLoggingIn ? 'Connecting…' : 'Sign In'}
        </Button>
      </header>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="max-w-2xl mx-auto">
          {/* Avatar */}
          <div className="mb-8 flex justify-center">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-primary/10 border-2 border-primary/20 flex items-center justify-center">
                <img
                  src="/assets/generated/bodyguard-avatar.dim_128x128.png"
                  alt="Financial Bodyguard"
                  className="w-20 h-20 rounded-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
                <Shield className="w-10 h-10 text-primary absolute" style={{ display: 'none' }} />
              </div>
              <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-accent-green flex items-center justify-center border-2 border-background">
                <Zap className="w-3 h-3 text-primary-foreground" />
              </div>
            </div>
          </div>

          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 leading-tight">
            Your Financial<br />
            <span className="text-primary">Bodyguard</span>
          </h1>
          <p className="text-lg text-muted-foreground mb-3 max-w-lg mx-auto">
            Stop impulse spending before it starts. EchoPath creates intentional friction between you and your wallet — so your future self says thank you.
          </p>
          <p className="text-sm text-muted-foreground/70 mb-10 italic">
            "I'm not here to judge. I'm here to make sure you actually buy that thing you'll still want tomorrow."
          </p>

          <Button
            onClick={login}
            disabled={isLoggingIn}
            size="lg"
            className="px-10 py-6 text-base font-semibold rounded-xl shadow-md hover:shadow-lg transition-all"
          >
            {isLoggingIn ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                Connecting…
              </span>
            ) : (
              'Get Started — It\'s Free'
            )}
          </Button>
          <p className="mt-3 text-xs text-muted-foreground">Secured by Internet Identity. No passwords, ever.</p>
        </div>

        {/* Features */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto w-full">
          {[
            {
              icon: <Lock className="w-5 h-5" />,
              title: '24-Hour Vault Lock',
              desc: 'Funds are locked for a cooling-off period. If you still want it tomorrow, it\'s yours.',
            },
            {
              icon: <TrendingUp className="w-5 h-5" />,
              title: 'Worth It Calculator',
              desc: 'See exactly how many days of work each purchase costs. Knowledge is power.',
            },
            {
              icon: <Zap className="w-5 h-5" />,
              title: 'Willpower Score',
              desc: 'Every time you save instead of spend, your score grows. Build the habit.',
            },
          ].map((f) => (
            <div
              key={f.title}
              className="bg-card border border-border rounded-xl p-6 text-left hover:border-primary/30 transition-colors"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-4">
                {f.icon}
              </div>
              <h3 className="font-semibold text-foreground mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="px-6 py-5 border-t border-border text-center text-xs text-muted-foreground">
        <p>
          © {new Date().getFullYear()} EchoPath. Built with{' '}
          <span className="text-destructive">♥</span> using{' '}
          <a
            href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname || 'echopath')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
