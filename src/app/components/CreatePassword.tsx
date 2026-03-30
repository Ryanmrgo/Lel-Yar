import { useState } from 'react';
import { motion } from 'motion/react';
import { Lock, Eye, EyeOff, CheckCircle, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router';
import { supabase } from '../../lib/supabase';

export function CreatePassword() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const navigate = useNavigate();

  // Password validation rules
  const hasMinLength = password.length >= 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const passwordsMatch = password === confirmPassword && confirmPassword !== '';
  const isValid = hasMinLength && hasUpperCase && hasLowerCase && hasNumber && passwordsMatch;

  const handleCreatePassword = async () => {
    if (!isValid) return;

    setErrorMessage(null);
    setIsSubmitting(true);

    const { error } = await supabase.auth.updateUser({ password });

    setIsSubmitting(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    navigate('/create-profile');
  };

  return (
    <div className="min-h-screen bg-white px-4 py-4 sm:px-6 md:px-8">
      <div className="mx-auto w-full max-w-md md:max-w-2xl lg:max-w-3xl bg-white min-h-[calc(100dvh-2rem)] rounded-2xl md:rounded-3xl border border-primary/10 shadow-sm overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-4 sm:px-6 md:px-8 pt-8 sm:pt-12 pb-6">
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.4 }}
        >
          <h1 className="text-[24px] sm:text-[28px] mb-2" style={{ color: '#2E7D32' }}>
            စကားဝှက်ဖန်တီးပါ
          </h1>
          <p className="text-[16px]" style={{ color: '#666' }}>
            သင့်အကောင့်အတွက် လုံခြုံသော စကားဝှက်ဖန်တီးပါ
          </p>
        </motion.div>

        {errorMessage && (
          <div className="text-sm rounded-lg px-3 py-2 mb-4" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}>
            {errorMessage}
          </div>
        )}
      </div>

      {/* Form Section */}
      <div className="flex-1 px-4 sm:px-6 md:px-8 py-4">
        {/* Password Input */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="mb-5"
        >
          <label className="block text-[16px] mb-2" style={{ color: '#666' }}>
            စကားဝှက်
          </label>
          <div className="flex items-center border-2 border-gray-300 rounded-xl overflow-hidden focus-within:border-[#2E7D32] transition-colors">
            {/* Lock Icon */}
            <div
              className="flex items-center px-4"
              style={{ 
                backgroundColor: '#F5F5DC',
                minHeight: '56px'
              }}
            >
              <Lock className="w-5 h-5" style={{ color: '#2E7D32' }} />
            </div>
            {/* Password Input */}
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="flex-1 px-4 text-[18px] bg-white outline-none"
              style={{ minHeight: '56px' }}
            />
            {/* Eye Toggle */}
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="px-4 hover:opacity-70 transition-opacity"
              style={{ minHeight: '56px' }}
            >
              {showPassword ? (
                <EyeOff className="w-5 h-5" style={{ color: '#666' }} />
              ) : (
                <Eye className="w-5 h-5" style={{ color: '#666' }} />
              )}
            </button>
          </div>
        </motion.div>

        {/* Confirm Password Input */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <label className="block text-[16px] mb-2" style={{ color: '#666' }}>
            စကားဝှက်အတည်ပြုပါ
          </label>
          <div className="flex items-center border-2 border-gray-300 rounded-xl overflow-hidden focus-within:border-[#2E7D32] transition-colors">
            {/* Lock Icon */}
            <div
              className="flex items-center px-4"
              style={{ 
                backgroundColor: '#F5F5DC',
                minHeight: '56px'
              }}
            >
              <Lock className="w-5 h-5" style={{ color: '#2E7D32' }} />
            </div>
            {/* Confirm Password Input */}
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="flex-1 px-4 text-[18px] bg-white outline-none"
              style={{ minHeight: '56px' }}
            />
            {/* Eye Toggle */}
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="px-4 hover:opacity-70 transition-opacity"
              style={{ minHeight: '56px' }}
            >
              {showConfirmPassword ? (
                <EyeOff className="w-5 h-5" style={{ color: '#666' }} />
              ) : (
                <Eye className="w-5 h-5" style={{ color: '#666' }} />
              )}
            </button>
          </div>
        </motion.div>

        {/* Password Requirements */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="rounded-2xl p-5 mb-6"
          style={{ backgroundColor: '#F5F5DC' }}
        >
          <p className="text-[14px] mb-3" style={{ color: '#333' }}>
            စကားဝှက်လိုအပ်ချက်များ:
          </p>
          <div className="space-y-2">
            <PasswordRequirement met={hasMinLength} text="အနည်းဆုံး ၈ လုံး" />
            <PasswordRequirement met={hasUpperCase} text="စာလုံးကြီး ၁ လုံး" />
            <PasswordRequirement met={hasLowerCase} text="စာလုံးသغယ် ၁ လုံး" />
            <PasswordRequirement met={hasNumber} text="ဂဏန်း ၁ လုံး" />
            <PasswordRequirement 
              met={passwordsMatch} 
              text="စကားဝှက်များ ကိုက်ညီရမည်" 
            />
          </div>
        </motion.div>
      </div>

      {/* Bottom Button */}
      <div className="px-4 sm:px-6 md:px-8 pb-6 sm:pb-8">
        <motion.button
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          onClick={handleCreatePassword}
          disabled={!isValid || isSubmitting}
          className="w-full rounded-2xl text-[17px] sm:text-[20px] text-white shadow-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            backgroundColor: '#2E7D32',
            minHeight: '64px',
          }}
        >
          {isSubmitting ? 'Saving...' : 'ဆက်လုပ်ပါ'}
        </motion.button>
      </div>
      </div>
    </div>
  );
}

function PasswordRequirement({ met, text }: { met: boolean; text: string }) {
  return (
    <div className="flex items-center gap-2">
      {met ? (
        <CheckCircle className="w-5 h-5" style={{ color: '#2E7D32' }} />
      ) : (
        <XCircle className="w-5 h-5" style={{ color: '#999' }} />
      )}
      <span 
        className="text-[14px]"
        style={{ color: met ? '#2E7D32' : '#666' }}
      >
        {text}
      </span>
    </div>
  );
}
