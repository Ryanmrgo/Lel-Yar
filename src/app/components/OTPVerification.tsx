import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router';
import { supabase } from '../../lib/supabase';
import { clearPendingAuthFlow, getPendingAuthFlow } from '../../lib/authFlow';

export function OTPVerification() {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [countdown, setCountdown] = useState(59);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const flow = searchParams.get('flow'); // 'login' or 'signup'
  const phoneFromQuery = searchParams.get('phone');
  const pending = getPendingAuthFlow();
  const phone = phoneFromQuery ?? pending?.phone ?? '';

  // Countdown timer
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleChange = (index: number, value: string) => {
    // Only allow numbers
    if (value && !/^\d$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    // Handle backspace
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').slice(0, 6);
    
    if (!/^\d+$/.test(pastedData)) return;

    const newOtp = [...otp];
    pastedData.split('').forEach((char, index) => {
      if (index < 6) {
        newOtp[index] = char;
      }
    });
    setOtp(newOtp);

    // Focus last filled input or next empty
    const nextIndex = Math.min(pastedData.length, 5);
    inputRefs.current[nextIndex]?.focus();
  };

  const handleVerify = async () => {
    const code = otp.join('');
    if (code.length !== 6 || !phone) {
      setErrorMessage('Missing OTP code or phone number. Please request a new OTP.');
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);
    const { error } = await supabase.auth.verifyOtp({
      phone,
      token: code,
      type: 'sms',
    });
    setIsSubmitting(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setShowSuccess(true);
  };

  const handleResend = async () => {
    if (countdown === 0) {
      if (!phone) {
        setErrorMessage('Phone number not found. Return to login and try again.');
        return;
      }

      setErrorMessage(null);
      const { error } = await supabase.auth.signInWithOtp({ phone });
      if (error) {
        setErrorMessage(error.message);
        return;
      }

      setCountdown(59);
    }
  };

  const handleContinue = () => {
    if (flow === 'signup') {
      // Sign up: go to create password
      navigate('/create-password');
    } else if (flow === 'login') {
      // Login: go directly to dashboard
      clearPendingAuthFlow();
      navigate('/app');
    }
  };

  const isOtpComplete = otp.every(digit => digit !== '');

  return (
    <div className="min-h-screen bg-white px-4 py-4 sm:px-6 md:px-8">
      <div className="mx-auto w-full max-w-md md:max-w-2xl lg:max-w-3xl bg-white min-h-[calc(100dvh-2rem)] rounded-2xl md:rounded-3xl border border-primary/10 shadow-sm overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-4 sm:px-6 md:px-8 pt-10 sm:pt-16 pb-6 sm:pb-8">
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.4 }}
        >
          <h1
            className="text-[24px] sm:text-[32px] mb-2"
            style={{ color: '#2E7D32' }}
          >
            Verify Your Number
          </h1>
          <p className="text-[15px] sm:text-[18px] text-gray-600">
            Enter the 6-digit code sent to your phone
          </p>
        </motion.div>
      </div>

      {/* OTP Input Section */}
      <div className="flex-1 px-4 sm:px-6 md:px-8 py-6 sm:py-8">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex justify-center gap-2 sm:gap-3 mb-8"
        >
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => (inputRefs.current[index] = el)}
              type="text"
              inputMode="numeric"
              maxLength={1}
              title={`OTP digit ${index + 1}`}
              aria-label={`OTP digit ${index + 1}`}
              value={digit}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={index === 0 ? handlePaste : undefined}
              className="w-11 h-14 sm:w-14 sm:h-16 text-center text-[22px] sm:text-[28px] border-2 rounded-2xl outline-none transition-all duration-200 focus:scale-105"
              style={{
                borderColor: digit ? '#2E7D32' : '#D1D5DB',
                color: '#2E7D32',
                backgroundColor: digit ? '#F0F9F4' : 'white',
              }}
            />
          ))}
        </motion.div>

        {errorMessage && (
          <div className="text-sm rounded-lg px-3 py-2 mb-4 text-center" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}>
            {errorMessage}
          </div>
        )}

        {/* Resend Code */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center"
        >
          <p className="text-[14px] sm:text-[16px] text-gray-600 mb-2">
            Didn't receive code?
          </p>
          <button
            onClick={handleResend}
            disabled={countdown > 0}
            className="text-[16px] sm:text-[18px] disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
            style={{ color: countdown === 0 ? '#2E7D32' : undefined }}
          >
            {countdown > 0 ? (
              <span>Resend in 0:{countdown.toString().padStart(2, '0')}</span>
            ) : (
              <span className="underline">Resend Code</span>
            )}
          </button>
        </motion.div>
      </div>

      {/* Verify Button */}
      <div className="px-4 sm:px-6 md:px-8 pb-8 sm:pb-12">
        <motion.button
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          onClick={handleVerify}
          disabled={!isOtpComplete || isSubmitting}
          className="w-full py-4 sm:py-6 rounded-2xl text-[17px] sm:text-[20px] text-white shadow-xl hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            backgroundColor: '#2E7D32',
            minHeight: '64px',
          }}
        >
          {isSubmitting ? 'Verifying...' : 'Verify'}
        </motion.button>
      </div>
      </div>

      {/* Success Overlay */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center px-4 sm:px-8 z-50"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setShowSuccess(false);
              }
            }}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: 'spring', duration: 0.5 }}
              className="bg-white rounded-3xl shadow-2xl p-6 sm:p-10 max-w-sm w-full"
            >
              {/* Animated Checkmark */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                className="flex justify-center mb-6"
              >
                <div
                  className="w-24 h-24 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: '#E8F5E9' }}
                >
                  <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
                  >
                    <CheckCircle
                      className="w-16 h-16"
                      style={{ color: '#2E7D32' }}
                      strokeWidth={2.5}
                    />
                  </motion.div>
                </div>
              </motion.div>

              {/* Success Text */}
              <motion.h2
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="text-[22px] sm:text-[28px] text-center mb-3"
                style={{ color: '#2E7D32' }}
              >
                Login Successful!
              </motion.h2>

              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-[16px] text-gray-600 text-center mb-8"
              >
                Welcome to Lel-Yar
              </motion.p>

              {/* Continue Button */}
              <motion.button
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.6 }}
                onClick={handleContinue}
                className="w-full py-5 rounded-2xl text-[18px] text-white shadow-lg hover:opacity-90 transition-opacity"
                style={{
                  backgroundColor: '#2E7D32',
                  minHeight: '60px',
                }}
              >
                Continue to Dashboard
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}