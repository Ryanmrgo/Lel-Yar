import { motion } from 'motion/react';
import { ArrowLeft, Cloud, Brain, TrendingUp, Shield } from 'lucide-react';
import { useNavigate } from 'react-router';

export function AboutLelya() {
  const navigate = useNavigate();

  const features = [
    {
      icon: Cloud,
      title: 'တိကျသော ရာသီဥတုနှင့် သီးနှံသတိပေးချက်များ',
      subtitle: 'Hyper-local Forecasts',
    },
    {
      icon: Brain,
      title: 'အင်တာနက်မလိုဘဲ သီးနှံရောဂါ စစ်ဆေးပေးခြင်း',
      subtitle: 'Offline AI Doctor',
    },
    {
      icon: TrendingUp,
      title: 'ဈေးကွက်ပေါက်ဈေးနှင့် ပွဲရုံသတင်းအချက်အလက်များ',
      subtitle: 'Transparent Prices',
    },
  ];

  return (
    <div className="min-h-screen bg-white px-4 py-4 sm:px-6 md:px-8">
      <div className="mx-auto w-full max-w-md md:max-w-2xl lg:max-w-3xl bg-white min-h-[calc(100dvh-2rem)] rounded-2xl md:rounded-3xl border border-primary/10 shadow-sm overflow-hidden flex flex-col">
      {/* Header with Back Button */}
      <div
        className="flex items-center px-6 border-b"
        style={{
          minHeight: '64px',
          borderColor: '#E5E7EB',
        }}
      >
        <button
          onClick={() => navigate(-1)}
          className="p-2 -ml-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ArrowLeft className="w-6 h-6" style={{ color: '#2E7D32' }} />
        </button>
        <h1 className="flex-1 text-center text-[18px] sm:text-[20px] pr-10" style={{ color: '#2E7D32' }}>
          လယ်ယာ အကြောင်း
        </h1>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto pb-24">
        {/* Logo Section */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, type: 'spring' }}
          className="flex flex-col items-center py-12"
        >
          {/* App Logo - Leaf in Shield */}
          <div
            className="w-32 h-32 rounded-3xl flex items-center justify-center shadow-lg mb-4"
            style={{ backgroundColor: '#E8F5E9' }}
          >
            <svg viewBox="0 0 100 100" className="w-20 h-20">
              {/* Shield Background */}
              <path
                d="M 50 10 L 75 20 L 75 45 Q 75 70 50 85 Q 25 70 25 45 L 25 20 Z"
                fill="#2E7D32"
                opacity="0.9"
              />
              
              {/* Leaf */}
              <g>
                {/* Main leaf shape */}
                <path
                  d="M 50 30 Q 60 35 62 45 Q 62 55 50 65 Q 38 55 38 45 Q 40 35 50 30 Z"
                  fill="#FFFFFF"
                />
                {/* Leaf vein */}
                <line
                  x1="50"
                  y1="30"
                  x2="50"
                  y2="65"
                  stroke="#2E7D32"
                  strokeWidth="2"
                />
                {/* Left veins */}
                <line
                  x1="50"
                  y1="40"
                  x2="42"
                  y2="45"
                  stroke="#2E7D32"
                  strokeWidth="1.5"
                />
                <line
                  x1="50"
                  y1="50"
                  x2="42"
                  y2="52"
                  stroke="#2E7D32"
                  strokeWidth="1.5"
                />
                {/* Right veins */}
                <line
                  x1="50"
                  y1="40"
                  x2="58"
                  y2="45"
                  stroke="#2E7D32"
                  strokeWidth="1.5"
                />
                <line
                  x1="50"
                  y1="50"
                  x2="58"
                  y2="52"
                  stroke="#2E7D32"
                  strokeWidth="1.5"
                />
              </g>
            </svg>
          </div>

          {/* App Name */}
          <h2 className="text-[26px] sm:text-[32px] mb-2" style={{ color: '#2E7D32' }}>
            လယ်ယာ
          </h2>
          <p className="text-[16px]" style={{ color: '#666' }}>
            Lelya
          </p>
        </motion.div>

        {/* Description Section */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="px-6 mb-8"
        >
          {/* Headline */}
          <h3 className="text-[19px] sm:text-[22px] mb-4 text-center" style={{ color: '#2E7D32' }}>
            မြန်မာတောင်သူများအတွက် ဒစ်ဂျစ်တယ်အကြံပေး
          </h3>

          {/* Description Paragraph */}
          <div
            className="rounded-2xl p-6"
            style={{ backgroundColor: '#F5F5DC' }}
          >
              <p className="text-[15px] sm:text-[16px] leading-relaxed" style={{ color: '#333' }}>
              'လယ်ယာ' (Lelya) သည် မြန်မာနိုင်ငံရှိ အသေးစားတောင်သူလယ်သမားများ၏ 
              စိုက်ပျိုးထုတ်လုပ်မှုနှင့် ဝင်ငွေတိုးတက်စေရန် ရည်ရွယ်ပါသည်။ 
              အင်တာနက်အခက်အခဲရှိသော ဒေသများတွင်လည်း အသုံးပြုနိုင်ရန် 
              ဒီဇိုင်းထုတ်ထားပြီး၊ အချက်အလက်လုံခြုံမှုကို ဦးစားပေးပါသည်။
            </p>
          </div>
        </motion.div>

        {/* Features Section */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="px-6 mb-8"
        >
          <h3 className="text-[18px] sm:text-[20px] mb-4" style={{ color: '#2E7D32' }}>
            အဓိကဝန်ဆောင်မှုများ
          </h3>

          <div className="space-y-4">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.4 + index * 0.1 }}
                  className="bg-white rounded-2xl p-5 shadow-md border-2"
                  style={{ borderColor: '#E8F5E9' }}
                >
                  <div className="flex items-start gap-4">
                    {/* Icon */}
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: '#E8F5E9' }}
                    >
                      <Icon className="w-6 h-6" style={{ color: '#2E7D32' }} />
                    </div>

                    {/* Text */}
                    <div className="flex-1">
                      <h4 className="text-[15px] sm:text-[16px] mb-1" style={{ color: '#2E7D32' }}>
                        {feature.title}
                      </h4>
                      <p className="text-[14px]" style={{ color: '#999' }}>
                        {feature.subtitle}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Version Info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="px-6 pb-6 text-center"
        >
          <p className="text-[14px]" style={{ color: '#999' }}>
            Version 1.0.0
          </p>
          <p className="text-[14px] mt-2" style={{ color: '#999' }}>
            © 2026 လယ်ယာ (Lelya)
          </p>
        </motion.div>
      </div>

      {/* Back Button - Fixed at Bottom */}
      <div className="px-4 sm:px-6 py-4 border-t" style={{ borderColor: '#E5E7EB' }}>
        <motion.button
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          onClick={() => navigate(-1)}
          className="w-full rounded-2xl text-[16px] sm:text-[18px] text-white shadow-lg hover:opacity-90 transition-opacity"
          style={{
            backgroundColor: '#2E7D32',
            minHeight: '56px',
          }}
        >
          နောက်သို့
        </motion.button>
      </div>
      </div>
    </div>
  );
}
