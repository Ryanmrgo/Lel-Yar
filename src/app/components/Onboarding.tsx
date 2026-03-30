import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router';
import { Cloud, MessageCircle, TrendingUp, ScanLine } from 'lucide-react';

interface OnboardingScreen {
  id: number;
  icon: React.ReactNode;
  headline: string;
  subtitle: string;
}

const screens: OnboardingScreen[] = [
  {
    id: 1,
    icon: <Cloud className="w-24 h-24 sm:w-32 sm:h-32" strokeWidth={1.5} />,
    headline: 'ရာသီဥတုခန့်မှန်းချက်',
    subtitle: 'မိုးနှင့် မုန်တိုင်းများမှ သီးနှံများကို ကာကွယ်နိုင်ရန် တိကျသော ရာသီဥတုခန့်မှန်းချက်နှင့် သတိပေးချက်များ ရယူပါ။',
  },
  {
    id: 2,
    icon: <MessageCircle className="w-24 h-24 sm:w-32 sm:h-32" strokeWidth={1.5} />,
    headline: 'AI အကြံပေးစနစ်',
    subtitle: 'သီးနှံနှင့်ပတ်သက်သော မေးခွန်းများ မေးမြန်းပြီး AI နည်းပညာဖြင့် အမြန်ဆုံး ကျွမ်းကျင်အကြံပြုချက်များ ရယူပါ။',
  },
  {
    id: 3,
    icon: <TrendingUp className="w-24 h-24 sm:w-32 sm:h-32" strokeWidth={1.5} />,
    headline: 'စျေးကွက်စျေးနှုန်းများ',
    subtitle: 'သီးနှံစျေးနှုန်းများကို အချိန်နှင့်တပြေးညီ စောင့်ကြည့်ပြီး အမြတ်အများဆုံးရမည့် အချိန်တွင် ရောင်းချနိုင်ပါသည်။',
  },
  {
    id: 4,
    icon: <ScanLine className="w-24 h-24 sm:w-32 sm:h-32" strokeWidth={1.5} />,
    headline: 'စပါးရောဂါ AI စစ်ဆေးမှု',
    subtitle: 'Crop Doctor AI classification model ဖြင့် စပါးအရွက်ရောဂါများကို ဓာတ်ပုံမှတစ်ဆင့် စစ်ဆေးပြီး ကုသနည်း အကြံပြုချက်များကို အမြန်ရယူပါ။',
  },
];

export function Onboarding() {
  const [currentScreen, setCurrentScreen] = useState(0);
  const navigate = useNavigate();

  const handleNext = () => {
    if (currentScreen < screens.length - 1) {
      setCurrentScreen(currentScreen + 1);
    } else {
      // Navigate to login screen after onboarding
      navigate('/login');
    }
  };

  const handleBack = () => {
    if (currentScreen > 0) {
      setCurrentScreen(currentScreen - 1);
    }
  };

  const currentScreenData = screens[currentScreen];

  return (
    <div className="h-full bg-white px-4 py-4 sm:px-6 md:px-8">
      <div className="mx-auto w-full max-w-md md:max-w-2xl lg:max-w-3xl bg-white h-full rounded-2xl md:rounded-3xl border border-primary/10 shadow-sm overflow-hidden flex flex-col">
      {/* Top Section - Illustration */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-8 pt-10 sm:pt-16 pb-6 sm:pb-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentScreen}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-xs"
          >
            {/* Illustration Circle Background */}
            <div
              className="w-48 h-48 sm:w-64 sm:h-64 mx-auto rounded-full flex items-center justify-center"
              style={{ backgroundColor: '#E8F5E9' }}
            >
              <div className="text-primary" style={{ color: '#2E7D32' }}>
                {currentScreenData.icon}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Middle Section - Text Content */}
      <div className="px-4 sm:px-8 pb-6 sm:pb-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentScreen}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="text-center"
          >
            <h1
              className="text-[24px] sm:text-[32px] mb-4 leading-tight"
              style={{ color: '#2E7D32' }}
            >
              {currentScreenData.headline}
            </h1>
            <p className="text-[15px] sm:text-[18px] leading-relaxed text-gray-600">
              {currentScreenData.subtitle}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Section - Navigation */}
      <div className="px-4 sm:px-8 pb-8 sm:pb-12">
        <div className="flex items-center justify-between mb-6">
          {/* Back Button */}
          <button
            onClick={handleBack}
            disabled={currentScreen === 0}
            className="text-[16px] sm:text-[18px] disabled:opacity-0 disabled:pointer-events-none transition-opacity"
            style={{ color: '#2E7D32' }}
          >
            နောက်သို့
          </button>

          {/* Pagination Dots */}
          <div className="flex gap-3">
            {screens.map((_, index) => (
              <div
                key={index}
                className="w-3 h-3 rounded-full transition-all duration-300"
                style={{
                  backgroundColor:
                    index === currentScreen ? '#2E7D32' : '#E0E0E0',
                  transform: index === currentScreen ? 'scale(1.2)' : 'scale(1)',
                }}
              />
            ))}
          </div>

          {/* Next Button */}
          <button
            onClick={handleNext}
            className="px-6 sm:px-8 py-2.5 sm:py-3 rounded-full text-[16px] sm:text-[18px] text-white shadow-lg hover:opacity-90 transition-opacity"
            style={{ backgroundColor: '#2E7D32' }}
          >
            {currentScreen === screens.length - 1 ? 'စတင်မည်' : 'ရှေ့သို့'}
          </button>
        </div>

        {/* Skip Button */}
        {currentScreen < screens.length - 1 && (
          <div className="text-center">
            <button
              onClick={() => navigate('/login')}
              className="text-[16px] text-gray-500 hover:text-gray-700 transition-colors"
            >
              ကျော်မည်
            </button>
          </div>
        )}
      </div>
      </div>
    </div>
  );
}