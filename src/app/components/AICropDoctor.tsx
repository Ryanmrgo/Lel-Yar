import { Camera, Eye, EyeOff, Wifi, WifiOff, Scan } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Switch } from './ui/switch';
import { useLanguage } from '../contexts/LanguageContext';
import { LanguageSwitch } from './LanguageSwitch';
import Webcam from 'react-webcam';

type DiagnoseResponse = {
  disease: string;
  confidence: number;
  symptoms: string;
  treatment: string;
};

type RecentScan = {
  id: string;
  disease: string;
  severity: string;
  date: string;
};

const backendBaseUrl =
  process.env.PUBLIC_BACKEND_BASE_URL ||
  process.env.REACT_APP_BACKEND_BASE_URL ||
  process.env.PARCEL_PUBLIC_BACKEND_BASE_URL ||
  'http://localhost:4000';

const CAMERA_CAPTURE_SIZE = 320;

export function AICropDoctor() {
  const [isPrivacyMode, setIsPrivacyMode] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<DiagnoseResponse | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [recentScans, setRecentScans] = useState<RecentScan[]>([]);
  const webcamRef = useRef<Webcam | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { t, language } = useLanguage();

  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;

  const severityLabel = (confidence: number) => {
    if (confidence >= 80) return t({ en: 'High', mm: 'မြင့်' });
    if (confidence >= 60) return t({ en: 'Moderate', mm: 'အလယ်အလတ်' });
    return t({ en: 'Mild', mm: 'အနည်းငယ်' });
  };

  const privacyBadgeText = useMemo(
    () => t({ en: 'Secure & Private', mm: 'လုံခြုံပြီး ကိုယ်ရေးကိုယ်တာ ကာကွယ်ထားသည်' }),
    [t],
  );

  const processDiagnosis = async (imageBlob: Blob) => {
    const formData = new FormData();
    formData.append('image', imageBlob, 'leaf-scan.jpg');
    formData.append('language', language === 'en' ? 'en' : 'mm');

    let result: DiagnoseResponse;

    if (isPrivacyMode) {
      result = {
        disease: t({ en: 'Local Privacy Scan', mm: 'ကိုယ်ရေးကိုယ်တာ Local Scan' }),
        confidence: 75,
        symptoms: t({
          en: 'Image processed in privacy mode without online upload.',
          mm: 'ဤဓာတ်ပုံကို အွန်လိုင်းမပို့ဘဲ ကိုယ်ရေးကိုယ်တာစနစ်ဖြင့် စစ်ဆေးထားသည်။',
        }),
        treatment: t({
          en: 'Enable online mode for full AI diagnosis. Keep using organic prevention and routine crop monitoring.',
          mm: 'AI စစ်ဆေးချက် အပြည့်အဝရရှိရန် အွန်လိုင်းမုဒ်ဖွင့်ပါ။ သဘာဝကာကွယ်နည်းများနှင့် ပုံမှန်စောင့်ကြည့်မှုကို ဆက်လုပ်ပါ။',
        }),
      };
    } else {
      const res = await fetch(`${backendBaseUrl}/api/diagnose`, {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const details = await res.text();
        throw new Error(`Diagnosis failed (${res.status}): ${details}`);
      }

      result = (await res.json()) as DiagnoseResponse;
    }

    setScanResult(result);

    setRecentScans((prev) => [
      {
        id: crypto.randomUUID(),
        disease: result.disease,
        severity: severityLabel(result.confidence),
        date: new Date().toLocaleString(),
      },
      ...prev,
    ].slice(0, 6));
  };

  const handleScan = async () => {
    if (isScanning) return;
    setIsScanning(true);
    setScanError(null);

    try {
      const screenshot = webcamRef.current?.getScreenshot();
      if (!screenshot) {
        throw new Error('Camera frame not available. Please allow camera access.');
      }

      const blob = await fetch(screenshot).then((r) => r.blob());
      await processDiagnosis(blob);
    } catch (error) {
      setScanError(error instanceof Error ? error.message : 'Unable to scan image.');
    } finally {
      setIsScanning(false);
    }
  };

  const handlePickFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileUpload: React.ChangeEventHandler<HTMLInputElement> = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setScanError('Please select an image file.');
      return;
    }

    if (isScanning) return;
    setIsScanning(true);
    setScanError(null);

    try {
      await processDiagnosis(file);
    } catch (error) {
      setScanError(error instanceof Error ? error.message : 'Unable to upload image.');
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-background overflow-y-auto pb-24 md:pb-28">
      {/* Header */}
      <div className="bg-primary text-primary-foreground px-4 py-5 pb-7 sm:px-6 md:px-8 lg:px-10 md:py-6 md:pb-8 rounded-b-[2rem] shadow-lg">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <h1 className="text-[24px] sm:text-[28px] md:text-[30px] mb-1">{t({ en: 'AI Crop Doctor', mm: 'AI သီးနှံဆရာဝန်' })}</h1>
            <p className="text-[15px] sm:text-[18px] opacity-90">
              {t({ en: 'Check Your Crop Health', mm: 'သင့်သီးနှံများ ကျန်းမာရေးစစ်ဆေးပါ' })}
            </p>
          </div>
          <LanguageSwitch />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-4 py-5 sm:px-6 md:px-8 lg:px-10 md:py-6 space-y-6 w-full max-w-5xl mx-auto">
        {/* Privacy Mode Toggle */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-3xl shadow-lg border-2 border-primary/20 p-6"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {isPrivacyMode ? (
                <EyeOff className="w-8 h-8 text-primary" />
              ) : (
                <Eye className="w-8 h-8 text-primary" />
              )}
              <div>
                <p className="text-[17px] sm:text-[20px]">{t({ en: 'Privacy Mode', mm: 'ကိုယ်ရေးကိုယ်တာ လုံခြုံမှုစနစ်' })}</p>
                <p className="text-[14px] text-muted-foreground">
                  {t({ en: 'No data sent online', mm: 'အင်တာနက်သို့ ဒေတာမပို့ပါ' })}
                </p>
              </div>
            </div>
            <Switch
              checked={isPrivacyMode}
              onCheckedChange={setIsPrivacyMode}
              className="scale-125"
            />
          </div>
        </motion.div>

        {/* Camera Viewfinder */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card rounded-3xl shadow-lg border-2 border-primary/20 overflow-hidden"
        >
          <div className="relative aspect-square bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
            <Webcam
              ref={webcamRef}
              audio={false}
              screenshotFormat="image/jpeg"
              videoConstraints={{
                facingMode: 'environment',
                width: { ideal: CAMERA_CAPTURE_SIZE },
                height: { ideal: CAMERA_CAPTURE_SIZE },
              }}
              className="absolute inset-0 h-full w-full object-cover"
            />

            <div className="absolute inset-0 bg-black/35" />
            <div className="absolute inset-[20%] border-2 border-white/80 rounded-xl bg-transparent" />

            {isScanning ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-[15%] border-4 border-transparent border-t-primary rounded-full z-20"
              />
            ) : null}
            
            {/* Corner markers for camera frame */}
            <div className="absolute top-5 left-5 sm:top-8 sm:left-8 w-10 h-10 sm:w-12 sm:h-12 border-t-4 border-l-4 border-primary rounded-tl-xl" />
            <div className="absolute top-5 right-5 sm:top-8 sm:right-8 w-10 h-10 sm:w-12 sm:h-12 border-t-4 border-r-4 border-primary rounded-tr-xl" />
            <div className="absolute bottom-5 left-5 sm:bottom-8 sm:left-8 w-10 h-10 sm:w-12 sm:h-12 border-b-4 border-l-4 border-primary rounded-bl-xl" />
            <div className="absolute bottom-5 right-5 sm:bottom-8 sm:right-8 w-10 h-10 sm:w-12 sm:h-12 border-b-4 border-r-4 border-primary rounded-br-xl" />

            <div className="text-center z-30 px-4">
              <Camera className="w-12 h-12 sm:w-16 sm:h-16 text-white/90 mx-auto mb-2" />
              <p className="text-[15px] sm:text-[18px] text-white">
                {isScanning
                  ? t({ en: 'Analyzing...', mm: 'စစ်ဆေးနေပါသည်...' })
                  : t({ en: 'Place leaf inside the square', mm: 'အရွက်ကို လေးထောင့်ကွက်အတွင်း ထားပါ' })}
              </p>
            </div>
          </div>

          {/* Scan Button */}
          <div className="p-6">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              title="Upload crop image"
              aria-label="Upload crop image"
              className="hidden"
            />
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleScan}
              disabled={isScanning}
              className="w-full h-12 sm:h-16 bg-primary text-primary-foreground rounded-full text-[16px] sm:text-[20px] shadow-lg disabled:opacity-50 flex items-center justify-center gap-3"
            >
              <Scan className="w-6 h-6 sm:w-7 sm:h-7" />
              {isScanning
                ? t({ en: 'Analyzing...', mm: 'စစ်ဆေးနေပါသည်...' })
                : t({ en: 'Start Scan', mm: 'စတင်စစ်ဆေးမည်' })}
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={handlePickFileClick}
              disabled={isScanning}
              className="w-full mt-3 h-11 sm:h-12 border-2 border-primary/30 text-primary rounded-full text-[14px] sm:text-[16px] disabled:opacity-50"
            >
              {t({ en: 'Upload from Gallery', mm: 'Gallery/File မှတင်မည်' })}
            </motion.button>
            {scanError && (
              <p className="mt-3 text-[14px] text-red-700">{scanError}</p>
            )}
          </div>
        </motion.div>

        {/* Offline Model Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-accent/10 rounded-2xl border-2 border-accent/30 p-5"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-accent rounded-full flex items-center justify-center">
              <WifiOff className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-[18px] text-foreground">
                {isOnline
                  ? t({ en: 'Online Diagnosis Ready', mm: 'အွန်လိုင်း Diagnosis အသင့်ဖြစ်' })
                  : t({ en: 'Offline Mode Active', mm: 'အော့ဖ်လိုင်းစနစ် လုပ်ဆောင်နေသည်' })}
              </p>
              <p className="text-[14px] text-muted-foreground">
                {isOnline
                  ? t({ en: 'Secure image processing without disk storage', mm: 'ဒစ်ခ်ပေါ်မသိမ်းဘဲ လုံခြုံစွာ စစ်ဆေးသည်' })
                  : t({ en: 'No internet required', mm: 'အင်တာနက်မလိုအပ်ပါ' })}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Recent Scans */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-card rounded-3xl shadow-lg border-2 border-primary/20 p-6"
        >
          <h3 className="text-[18px] sm:text-[22px] mb-4">{t({ en: 'Recent Scans', mm: 'မကြာသေးမီ စစ်ဆေးမှုများ' })}</h3>
          <div className="space-y-3">
            {recentScans.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-4 bg-secondary/30 rounded-2xl"
              >
                <div>
                  <p className="text-[18px]">{item.disease}</p>
                  <p className="text-[14px] text-muted-foreground">{item.date}</p>
                </div>
                <span
                  className={`px-4 py-2 rounded-full text-[14px] ${
                    item.severity === t({ en: 'Mild', mm: 'အနည်းငယ်' })
                      ? 'bg-yellow-500/20 text-yellow-700'
                      : item.severity === t({ en: 'Moderate', mm: 'အလယ်အလတ်' })
                      ? 'bg-orange-500/20 text-orange-700'
                      : 'bg-orange-500/20 text-orange-700'
                  }`}
                >
                  {item.severity}
                </span>
              </div>
            ))}
            {!recentScans.length && (
              <div className="p-4 bg-secondary/30 rounded-2xl text-[16px] text-muted-foreground">
                {t({ en: 'No scans yet. Start your first scan.', mm: 'စစ်ဆေးမှုမရှိသေးပါ။ ပထမအကြိမ် စတင်စစ်ဆေးပါ။' })}
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {scanResult && (
        <div className="fixed inset-0 z-[70] bg-black/40 flex items-end sm:items-center justify-center p-3 sm:p-4">
          <div className="w-full max-w-xl bg-white rounded-3xl p-4 sm:p-6 shadow-2xl border-2 border-primary/20 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <h3 className="text-[22px] text-primary">{scanResult.disease}</h3>
                <p className="text-[16px] text-muted-foreground">{t({ en: 'Confidence', mm: 'ယုံကြည်နိုင်မှုနှုန်း' })}: {scanResult.confidence}%</p>
              </div>
              <span className="text-[12px] px-3 py-1 rounded-full bg-primary/10 text-primary">{privacyBadgeText}</span>
            </div>

            <div className="mb-4 p-4 rounded-2xl bg-secondary/30">
              <p className="text-[18px] mb-2">{t({ en: 'Why this result?', mm: 'ဘာကြောင့်ဒီလိုပြသလဲ?' })}</p>
              <p className="text-[15px] text-muted-foreground">{scanResult.symptoms}</p>
            </div>

            <div className="mb-5 p-4 rounded-2xl bg-accent/10 border border-accent/30">
              <p className="text-[18px] mb-2">{t({ en: 'Treatment Methods', mm: 'ကုသရန်နည်းလမ်းများ' })}</p>
              <p className="text-[15px] text-muted-foreground">{scanResult.treatment}</p>
            </div>

            <button
              onClick={() => setScanResult(null)}
              className="w-full h-12 rounded-xl bg-primary text-white"
            >
              {t({ en: 'Close', mm: 'ပိတ်မည်' })}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}