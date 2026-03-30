import { motion } from 'motion/react';
import { 
  User, 
  Languages, 
  HelpCircle, 
  Star, 
  Info, 
  Trash2, 
  LogOut,
  ChevronRight,
  Home as HomeIcon,
  CloudSun,
  TrendingUp,
  Bot,
  UserCircle
} from 'lucide-react';
import { useNavigate, useLocation, Link } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';

export function AccountProfile() {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, user, signOut } = useAuth();
  const { language, setLanguage, t } = useLanguage();

  const displayName = profile?.full_name || t({ en: 'Lelya Farmer', mm: 'လယ်ယာ တောင်သူ' });
  const displayPhone = profile?.phone_number || user?.phone || '';

  const menuItems = [
    {
      icon: User,
      label: t({ en: 'Edit Profile', mm: 'ပရိုဖိုင်ပြင်ဆင်ရန်' }),
      action: () => navigate('/create-profile'),
      color: '#2E7D32',
    },
    {
      icon: Languages,
      label: t({ en: 'Switch Language', mm: 'ဘာသာစကားရွေးချယ်ရန်' }),
      badge: language === 'en' ? 'English' : 'မြန်မာ',
      action: () => setLanguage(language === 'en' ? 'mm' : 'en'),
      color: '#2E7D32',
    },
    {
      icon: HelpCircle,
      label: t({ en: 'FAQ', mm: 'အမေးများသောမေးခွန်းများ' }),
      action: () => console.log('FAQ'),
      color: '#2E7D32',
    },
    {
      icon: Star,
      label: t({ en: 'Send Feedback', mm: 'အကြံပြုချက်ပေးပို့ရန်' }),
      action: () => console.log('Feedback'),
      color: '#2E7D32',
    },
    {
      icon: Info,
      label: t({ en: 'About Lelya', mm: 'လယ်ယာ အကြောင်း' }),
      action: () => navigate('/about'),
      color: '#2E7D32',
    },
    {
      icon: Trash2,
      label: t({ en: 'Delete Account', mm: 'အကောင့်ဖျက်သိမ်းရန်' }),
      action: () => console.log('Delete account'),
      color: '#DC2626',
      destructive: true,
    },
    {
      icon: LogOut,
      label: t({ en: 'Log Out', mm: 'ထွက်ရန်' }),
      action: async () => {
        await signOut();
        navigate('/login');
      },
      color: '#2E7D32',
    },
  ];

  const bottomNavItems = [
    { path: '/app', icon: HomeIcon, label: t({ en: 'Home', mm: 'ပင်မ' }) },
    { path: '/app/doctor', icon: CloudSun, label: t({ en: 'Doctor', mm: 'ဆရာဝန်' }) },
    { path: '/app/market', icon: TrendingUp, label: t({ en: 'Market', mm: 'ဈေးကွက်' }) },
    { path: '/app/ai-advisor', icon: Bot, label: t({ en: 'Chat', mm: 'ချက်တင်' }) },
    { path: '/app/account', icon: UserCircle, label: t({ en: 'Account', mm: 'အကောင့်' }) },
  ];

  return (
    <div className="flex flex-col h-full bg-gray-50 overflow-y-auto pb-24 md:pb-28">
      {/* Header Illustration - Agricultural Landscape */}
      <div className="relative h-[180px] sm:h-[200px]" style={{ backgroundColor: '#2E7D32' }}>
        <svg
          viewBox="0 0 400 200"
          className="w-full h-full"
          preserveAspectRatio="xMidYMid slice"
        >
          {/* Sky gradient */}
          <defs>
            <linearGradient id="skyGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" style={{ stopColor: '#4CAF50', stopOpacity: 1 }} />
              <stop offset="100%" style={{ stopColor: '#2E7D32', stopOpacity: 1 }} />
            </linearGradient>
          </defs>
          <rect width="400" height="200" fill="url(#skyGradient)" />
          
          {/* Rolling hills - back layer */}
          <path
            d="M 0 120 Q 100 80 200 120 T 400 120 L 400 200 L 0 200 Z"
            fill="#388E3C"
            opacity="0.6"
          />
          
          {/* Rolling hills - middle layer */}
          <path
            d="M 0 140 Q 80 110 160 140 T 320 140 T 400 140 L 400 200 L 0 200 Z"
            fill="#43A047"
            opacity="0.8"
          />
          
          {/* Rolling hills - front layer */}
          <path
            d="M 0 160 Q 100 130 200 160 T 400 160 L 400 200 L 0 200 Z"
            fill="#66BB6A"
          />
          
          {/* Field rows */}
          <g opacity="0.3">
            <line x1="20" y1="175" x2="120" y2="165" stroke="#2E7D32" strokeWidth="2" />
            <line x1="30" y1="180" x2="130" y2="170" stroke="#2E7D32" strokeWidth="2" />
            <line x1="140" y1="170" x2="240" y2="175" stroke="#2E7D32" strokeWidth="2" />
            <line x1="150" y1="175" x2="250" y2="180" stroke="#2E7D32" strokeWidth="2" />
          </g>
          
          {/* Small trees */}
          <g>
            {/* Tree 1 */}
            <rect x="70" y="145" width="4" height="15" fill="#5D4037" />
            <circle cx="72" cy="145" r="8" fill="#1B5E20" />
            
            {/* Tree 2 */}
            <rect x="280" y="135" width="4" height="18" fill="#5D4037" />
            <circle cx="282" cy="135" r="10" fill="#1B5E20" />
            
            {/* Tree 3 */}
            <rect x="350" y="150" width="3" height="12" fill="#5D4037" />
            <circle cx="351.5" cy="150" r="7" fill="#1B5E20" />
          </g>
          
          {/* Sun */}
          <circle cx="340" cy="40" r="20" fill="#FDD835" opacity="0.8" />
          <circle cx="340" cy="40" r="25" fill="#FDD835" opacity="0.3" />
        </svg>
      </div>

      {/* Profile Section */}
      <div className="relative px-4 sm:px-6 md:px-8 -mt-16 mb-6 w-full max-w-3xl mx-auto">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, type: 'spring' }}
          className="flex flex-col items-center"
        >
          {/* Avatar Circle */}
          <div
            className="w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-white shadow-xl flex items-center justify-center overflow-hidden"
            style={{ backgroundColor: '#E8F5E9' }}
          >
            {/* Farmer Illustration */}
            <svg viewBox="0 0 100 100" className="w-20 h-20 sm:w-24 sm:h-24">
              {/* Face */}
              <circle cx="50" cy="40" r="18" fill="#FFCC80" />
              
              {/* Hat */}
              <ellipse cx="50" cy="28" rx="22" ry="8" fill="#8D6E63" />
              <path d="M 28 28 L 28 24 L 72 24 L 72 28 Z" fill="#6D4C41" />
              <rect x="42" y="20" width="16" height="4" rx="2" fill="#6D4C41" />
              
              {/* Eyes */}
              <circle cx="44" cy="38" r="2" fill="#3E2723" />
              <circle cx="56" cy="38" r="2" fill="#3E2723" />
              
              {/* Smile */}
              <path
                d="M 42 46 Q 50 50 58 46"
                stroke="#3E2723"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
              />
              
              {/* Body - shirt */}
              <path d="M 32 58 L 32 70 Q 32 75 37 75 L 63 75 Q 68 75 68 70 L 68 58 Z" fill="#4CAF50" />
              
              {/* Collar */}
              <path d="M 42 58 L 45 62 L 50 60 L 55 62 L 58 58" fill="#388E3C" />
              
              {/* Arms */}
              <rect x="25" y="58" width="7" height="20" rx="3" fill="#FFCC80" />
              <rect x="68" y="58" width="7" height="20" rx="3" fill="#FFCC80" />
            </svg>
          </div>

          {/* Name */}
          <h2 className="text-[20px] sm:text-[24px] mt-4 mb-1" style={{ color: '#2E7D32' }}>
            {displayName}
          </h2>

          {/* Phone Number */}
          <p className="text-[16px] text-gray-600">{displayPhone}</p>
        </motion.div>
      </div>

      {/* Settings Menu Card */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mx-4 sm:mx-6 md:mx-8 mb-6 bg-white rounded-3xl shadow-lg overflow-hidden w-auto max-w-3xl self-center"
      >
        {menuItems.map((item, index) => {
          const Icon = item.icon;
          const isLast = index === menuItems.length - 1;

          return (
            <button
              key={item.label}
              onClick={item.action}
              className="w-full flex items-center px-6 py-5 hover:bg-gray-50 transition-colors active:bg-gray-100"
              style={{
                borderBottom: isLast ? 'none' : '1px solid #F3F4F6',
              }}
            >
              {/* Left Icon */}
              <Icon
                className="w-6 h-6 mr-4 flex-shrink-0"
                style={{ color: item.color }}
              />

              {/* Label */}
              <span
                className="flex-1 text-left text-[16px] sm:text-[18px]"
                style={{ color: item.destructive ? '#DC2626' : '#374151' }}
              >
                {item.label}
              </span>

              {/* Badge (for Language Setting) */}
              {item.badge && (
                <span
                  className="px-3 py-1 rounded-full text-[14px] mr-2"
                  style={{
                    backgroundColor: '#E8F5E9',
                    color: '#2E7D32',
                  }}
                >
                  {item.badge}
                </span>
              )}

              {/* Right Chevron */}
              <ChevronRight
                className="w-5 h-5 flex-shrink-0"
                style={{ color: item.destructive ? '#DC2626' : '#9CA3AF' }}
              />
            </button>
          );
        })}
      </motion.div>

      {/* Bottom Navigation Bar */}
      <div
        className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg"
        style={{ height: '80px' }}
      >
        <div className="max-w-[480px] md:max-w-3xl lg:max-w-5xl mx-auto flex items-center justify-around h-full px-2 md:px-3">
          {bottomNavItems.map((item) => {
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
                    layoutId="activeBottomTab"
                    className="absolute inset-0 rounded-2xl"
                    style={{ backgroundColor: 'rgba(46, 125, 50, 0.1)' }}
                    transition={{ type: 'spring', duration: 0.5 }}
                  />
                )}
                <div className="relative z-10 flex flex-col items-center">
                  <Icon
                    className="w-6 h-6 mb-1"
                    style={{
                      color: isActive ? '#2E7D32' : '#9CA3AF',
                    }}
                  />
                  <span
                    className="text-[12px]"
                    style={{
                      color: isActive ? '#2E7D32' : '#9CA3AF',
                    }}
                  >
                    {item.label}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}