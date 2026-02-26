import { useState, useRef, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Camera, ScanLine, CheckCircle, RefreshCw, Type } from 'lucide-react';
import { toast } from 'sonner';

interface ScannerPageProps {
  onBack: () => void;
  onPriceConfirmed: (price: number, itemName: string) => void;
}

type ScanMode = 'camera' | 'manual';
type ScanState = 'idle' | 'captured' | 'confirm';

export default function ScannerPage({ onBack, onPriceConfirmed }: ScannerPageProps) {
  const [mode, setMode] = useState<ScanMode>('camera');
  const [scanState, setScanState] = useState<ScanState>('idle');
  const [capturedImageUrl, setCapturedImageUrl] = useState<string>('');
  const [detectedPrice, setDetectedPrice] = useState<string>('');
  const [itemName, setItemName] = useState('');
  const [manualPrice, setManualPrice] = useState('');
  const [manualItemName, setManualItemName] = useState('');
  const [cameraError, setCameraError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = useCallback(async () => {
    try {
      setCameraError(null);
      setScanState('idle');
      setCapturedImageUrl('');
      setDetectedPrice('');
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Camera access denied';
      setCameraError(msg);
      toast.error('Camera access denied. Try manual entry instead.');
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (mode === 'camera') {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [mode, startCamera, stopCamera]);

  const captureFrame = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);

    const imageUrl = canvas.toDataURL('image/jpeg', 0.85);
    setCapturedImageUrl(imageUrl);
    setScanState('captured');
    // Pause the live feed — keep stream alive so we can retake
    if (videoRef.current) {
      videoRef.current.pause();
    }
  };

  const handleRetake = () => {
    setCapturedImageUrl('');
    setDetectedPrice('');
    setScanState('idle');
    if (videoRef.current && streamRef.current) {
      videoRef.current.play();
    }
  };

  const handleConfirmScanned = () => {
    const price = parseFloat(detectedPrice);
    if (!price || price <= 0) {
      toast.error('Please enter the price you see on the tag');
      return;
    }
    stopCamera();
    onPriceConfirmed(price, itemName || 'Scanned Item');
  };

  const handleManualSubmit = () => {
    const price = parseFloat(manualPrice);
    if (!price || price <= 0) {
      toast.error('Please enter a valid price');
      return;
    }
    onPriceConfirmed(price, manualItemName || 'Manual Item');
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="px-5 py-4 flex items-center gap-3 border-b border-border bg-card">
        <Button variant="ghost" size="icon" onClick={() => { stopCamera(); onBack(); }}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="font-semibold text-foreground">Price Scanner</h1>
          <p className="text-xs text-muted-foreground">Scan a price tag before you buy</p>
        </div>
      </header>

      <main className="flex-1 px-5 py-6 max-w-lg mx-auto w-full space-y-5">
        {/* Mode Toggle */}
        <div className="flex gap-2 bg-muted rounded-lg p-1">
          <button
            onClick={() => { setMode('camera'); setScanState('idle'); }}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition-all ${
              mode === 'camera'
                ? 'bg-card text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Camera className="w-4 h-4" />
            Camera
          </button>
          <button
            onClick={() => setMode('manual')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition-all ${
              mode === 'manual'
                ? 'bg-card text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Type className="w-4 h-4" />
            Manual
          </button>
        </div>

        {mode === 'camera' && (
          <div className="space-y-4">
            {/* Camera / Captured View */}
            <div className="relative bg-black rounded-xl overflow-hidden aspect-video">
              {cameraError ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white p-6 text-center">
                  <Camera className="w-10 h-10 opacity-50" />
                  <p className="text-sm opacity-70">{cameraError}</p>
                  <Button size="sm" variant="outline" onClick={startCamera} className="text-white border-white/30">
                    <RefreshCw className="w-3 h-3 mr-2" />
                    Retry
                  </Button>
                </div>
              ) : scanState === 'captured' && capturedImageUrl ? (
                /* Show the captured still frame */
                <img
                  src={capturedImageUrl}
                  alt="Captured frame"
                  className="w-full h-full object-cover"
                />
              ) : (
                <>
                  <video
                    ref={videoRef}
                    className="w-full h-full object-cover"
                    playsInline
                    muted
                    autoPlay
                  />
                  {/* Scan overlay */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-48 h-24 border-2 border-primary/70 rounded-lg relative">
                      <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-primary rounded-tl" />
                      <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-primary rounded-tr" />
                      <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-primary rounded-bl" />
                      <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-primary rounded-br" />
                    </div>
                  </div>
                </>
              )}
            </div>
            <canvas ref={canvasRef} className="hidden" />

            {scanState === 'captured' ? (
              /* After capture: user enters the price they see */
              <div className="bg-card border border-border rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-success" />
                  <span className="font-semibold text-foreground">Frame captured — enter the price</span>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="capturedPrice">Price on the tag (USD)</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                    <Input
                      id="capturedPrice"
                      type="number"
                      placeholder="0.00"
                      value={detectedPrice}
                      onChange={(e) => setDetectedPrice(e.target.value)}
                      className="pl-7"
                      min="0"
                      step="0.01"
                      autoFocus
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="itemNameScanned">Item Name (optional)</Label>
                  <Input
                    id="itemNameScanned"
                    placeholder="e.g. Sneakers, Coffee Maker…"
                    value={itemName}
                    onChange={(e) => setItemName(e.target.value)}
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={handleRetake}
                    className="flex-1"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Retake
                  </Button>
                  <Button
                    onClick={handleConfirmScanned}
                    className="flex-1"
                    disabled={!detectedPrice || parseFloat(detectedPrice) <= 0}
                  >
                    Confirm Price
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                onClick={captureFrame}
                disabled={!!cameraError}
                size="lg"
                className="w-full gap-2"
              >
                <ScanLine className="w-5 h-5" />
                Capture Price Tag
              </Button>
            )}
          </div>
        )}

        {mode === 'manual' && (
          <div className="space-y-4">
            <div className="bg-card border border-border rounded-xl p-5 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="manualPrice">Item Price (USD)</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                  <Input
                    id="manualPrice"
                    type="number"
                    placeholder="0.00"
                    value={manualPrice}
                    onChange={(e) => setManualPrice(e.target.value)}
                    className="pl-7"
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="manualItemName">Item Name (optional)</Label>
                <Input
                  id="manualItemName"
                  placeholder="e.g. Sneakers, Coffee Maker…"
                  value={manualItemName}
                  onChange={(e) => setManualItemName(e.target.value)}
                />
              </div>
              <Button
                onClick={handleManualSubmit}
                size="lg"
                className="w-full"
                disabled={!manualPrice || parseFloat(manualPrice) <= 0}
              >
                Analyze This Purchase
              </Button>
            </div>
          </div>
        )}

        {/* Bodyguard tip */}
        <div className="bg-primary/5 border border-primary/15 rounded-xl p-4">
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">💡 Bodyguard tip:</span>{' '}
            {mode === 'camera'
              ? 'Point the camera at the price tag, tap "Capture Price Tag", then type in the price you see.'
              : 'Type the price you see on the tag and I\'ll show you what it really costs.'}
          </p>
        </div>
      </main>
    </div>
  );
}
