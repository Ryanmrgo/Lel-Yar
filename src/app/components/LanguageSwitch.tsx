import { Globe } from 'lucide-react';
import { motion } from 'motion/react';
import { useLanguage } from '../contexts/LanguageContext';

export function LanguageSwitch() {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="flex items-center gap-2">
      <Globe className="w-5 h-5 text-primary-foreground/70" />
      <div className="relative bg-white/20 rounded-full p-1 backdrop-blur-sm">
        <motion.div
          className="absolute top-1 bottom-1 bg-white rounded-full shadow-md"
          initial={false}
          animate={{
            left: language === 'en' ? '4px' : '50%',
            right: language === 'en' ? '50%' : '4px',
          }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        />
        <div className="relative flex">
          <button
            onClick={() => setLanguage('en')}
            className={`px-4 py-1.5 rounded-full text-[14px] font-medium transition-colors min-w-[48px] ${
              language === 'en'
                ? 'text-primary'
                : 'text-primary-foreground hover:text-primary-foreground/80'
            }`}
            aria-label="Switch to English"
          >
            EN
          </button>
          <button
            onClick={() => setLanguage('mm')}
            className={`px-4 py-1.5 rounded-full text-[14px] font-medium transition-colors min-w-[48px] ${
              language === 'mm'
                ? 'text-primary'
                : 'text-primary-foreground hover:text-primary-foreground/80'
            }`}
            aria-label="Switch to Myanmar"
          >
            MM
          </button>
        </div>
      </div>
    </div>
  );
}
