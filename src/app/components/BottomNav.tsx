import { Home, Stethoscope, TrendingUp, BookOpen, Shield, Users } from 'lucide-react';
import { Link, useLocation } from 'react-router';
import { motion } from 'motion/react';
import { useLanguage } from '../contexts/LanguageContext';

export function BottomNav() {
  const location = useLocation();
  const { t } = useLanguage();
  
  const navItems = [
    { path: '/app', icon: Home, label: t({ en: 'Home', mm: 'ပင်မ' }) },
    { path: '/app/doctor', icon: Stethoscope, label: t({ en: 'Doctor', mm: 'ဆရာဝန်' }) },
    { path: '/app/community', icon: Users, label: t({ en: 'Community', mm: 'အသိုင်းအဝိုင်း' }) },
    { path: '/app/market', icon: TrendingUp, label: t({ en: 'Market', mm: 'စျေးကွက်' }) },
    { path: '/app/learn', icon: BookOpen, label: t({ en: 'Learn', mm: 'သင်ယူမည်' }) },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t-2 border-primary/20 shadow-2xl z-40">
      <div className="max-w-[480px] md:max-w-3xl lg:max-w-5xl mx-auto flex items-center justify-around h-20 md:h-[84px] px-2 md:px-3">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className="flex flex-col items-center justify-center flex-1 h-full relative"
            >
              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 bg-primary/10 rounded-2xl"
                  transition={{ type: 'spring', duration: 0.5 }}
                />
              )}
              <div className="relative z-10 flex flex-col items-center">
                <Icon
                  className={`w-6 h-6 md:w-7 md:h-7 mb-1 ${
                    isActive ? 'text-primary' : 'text-muted-foreground'
                  }`}
                />
                <span
                  className={`text-[11px] md:text-[12px] ${
                    isActive ? 'text-primary' : 'text-muted-foreground'
                  }`}
                >
                  {item.label}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}