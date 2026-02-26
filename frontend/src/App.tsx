import { useState } from 'react';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetMyProfile } from './hooks/useQueries';
import LandingPage from './pages/LandingPage';
import OnboardingPage from './pages/OnboardingPage';
import DashboardPage from './pages/DashboardPage';
import ScannerPage from './pages/ScannerPage';
import SettingsPage from './pages/SettingsPage';
import WorthItPage from './pages/WorthItPage';
import { Toaster } from '@/components/ui/sonner';

export type AppPage = 'dashboard' | 'scanner' | 'settings' | 'worthit';

export interface ScannedItem {
  price: number;
  itemName: string;
}

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const { data: profile, isLoading: profileLoading } = useGetMyProfile();
  const [currentPage, setCurrentPage] = useState<AppPage>('dashboard');
  const [scannedItem, setScannedItem] = useState<ScannedItem | null>(null);

  if (isInitializing || (identity && profileLoading)) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <p className="text-muted-foreground font-medium">Loading EchoPath…</p>
        </div>
      </div>
    );
  }

  if (!identity) {
    return (
      <>
        <LandingPage />
        <Toaster />
      </>
    );
  }

  if (profile && !profile.onboardingComplete) {
    return (
      <>
        <OnboardingPage />
        <Toaster />
      </>
    );
  }

  const navigate = (page: AppPage) => setCurrentPage(page);

  return (
    <>
      {currentPage === 'dashboard' && (
        <DashboardPage
          onNavigate={navigate}
          onScanNow={() => navigate('scanner')}
        />
      )}
      {currentPage === 'scanner' && (
        <ScannerPage
          onBack={() => navigate('dashboard')}
          onPriceConfirmed={(price, itemName) => {
            setScannedItem({ price, itemName });
            navigate('worthit');
          }}
        />
      )}
      {currentPage === 'worthit' && scannedItem && (
        <WorthItPage
          scannedItem={scannedItem}
          onBack={() => navigate('scanner')}
          onDone={() => {
            setScannedItem(null);
            navigate('dashboard');
          }}
        />
      )}
      {currentPage === 'settings' && (
        <SettingsPage onBack={() => navigate('dashboard')} />
      )}
      <Toaster />
    </>
  );
}
