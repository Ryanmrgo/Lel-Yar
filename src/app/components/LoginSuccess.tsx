import { useEffect } from 'react';
import { motion } from 'motion/react';
import { CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router';

export function LoginSuccess() {
  const navigate = useNavigate();

  // Auto-navigate after 2 seconds, or user can click button immediately
  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/app');
    }, 2500);

    return () => clearTimeout(timer);
  }, [navigate]);

  const handleGoToDashboard = () => {
    navigate('/app');
  };

  return (
    <div className="min-h-screen bg-white px-4 py-4 sm:px-6 md:px-8">
      <div className="mx-auto w-full max-w-md md:max-w-2xl lg:max-w-3xl bg-white min-h-[calc(100dvh-2rem)] rounded-2xl md:rounded-3xl border border-primary/10 shadow-sm overflow-hidden flex flex-col">
      {/* Main Content - Centered */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 md:px-8">
        {/* Success Checkmark Icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ 
            type: 'spring',
            stiffness: 200,
            damping: 15,
            duration: 0.6 
          }}
          className="mb-8"
        >
          <div
            className="w-24 h-24 sm:w-32 sm:h-32 rounded-full flex items-center justify-center"
            style={{ 
              backgroundColor: 'rgba(46, 125, 50, 0.1)',
              border: '4px solid #2E7D32'
            }}
          >
            <CheckCircle 
              className="w-14 h-14 sm:w-20 sm:h-20" 
              style={{ color: '#2E7D32' }}
              strokeWidth={2.5}
            />
          </div>
        </motion.div>

        {/* Success Headline */}
        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-[20px] sm:text-[24px] text-center mb-4"
          style={{ color: '#2E7D32' }}
        >
          အကောင့်ဝင်ခြင်း အောင်မြင်ပါသည်
        </motion.h1>

        {/* Welcome Subtext */}
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-[14px] sm:text-[16px] text-center px-2 sm:px-8"
          style={{ color: '#666' }}
        >
          Welcome back! Your dashboard is ready.
        </motion.p>

        {/* Loading indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-8"
        >
          <div className="flex gap-2">
            <motion.div
              animate={{ 
                scale: [1, 1.2, 1],
                opacity: [0.5, 1, 0.5]
              }}
              transition={{ 
                duration: 1.5,
                repeat: Infinity,
                delay: 0
              }}
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: '#2E7D32' }}
            />
            <motion.div
              animate={{ 
                scale: [1, 1.2, 1],
                opacity: [0.5, 1, 0.5]
              }}
              transition={{ 
                duration: 1.5,
                repeat: Infinity,
                delay: 0.2
              }}
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: '#2E7D32' }}
            />
            <motion.div
              animate={{ 
                scale: [1, 1.2, 1],
                opacity: [0.5, 1, 0.5]
              }}
              transition={{ 
                duration: 1.5,
                repeat: Infinity,
                delay: 0.4
              }}
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: '#2E7D32' }}
            />
          </div>
        </motion.div>
      </div>

      {/* Bottom Button */}
      <div className="px-4 sm:px-6 md:px-8 pb-6 sm:pb-8">
        <motion.button
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          onClick={handleGoToDashboard}
          className="w-full rounded-2xl text-[17px] sm:text-[20px] text-white shadow-lg hover:opacity-90 transition-opacity"
          style={{
            backgroundColor: '#2E7D32',
            minHeight: '64px',
          }}
        >
          ပင်မစာမျက်နှာသို့ သွားမည်
        </motion.button>
      </div>
      </div>
    </div>
  );
}
