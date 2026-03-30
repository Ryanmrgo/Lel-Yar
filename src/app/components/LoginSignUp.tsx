import { useState } from 'react';
import { motion } from 'motion/react';
import { User, Lock, Eye, EyeOff, Mail, BookOpen } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router';
import { supabase } from '../../lib/supabase';

export function LoginSignUp() {
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>('login');
  const [password, setPassword] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [confirmSignupPassword, setConfirmSignupPassword] = useState('');
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showConfirmSignupPassword, setShowConfirmSignupPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const linkConfirmed = searchParams.get('confirmed') === '1';

  const isLoginEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginEmail.trim());
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signupEmail.trim());
  const isSignupPasswordValid = signupPassword.length >= 8;
  const isSignupPasswordMatch = signupPassword === confirmSignupPassword && confirmSignupPassword.length > 0;

  const canSubmit =
    activeTab === 'login'
      ? isLoginEmailValid && password.length > 0
      : isEmailValid && isSignupPasswordValid && isSignupPasswordMatch;

  const handleLogin = () => {
    void (async () => {
      setErrorMessage(null);
      setInfoMessage(null);

      if (!isLoginEmailValid) {
        setErrorMessage('Please enter a valid email address.');
        return;
      }

      if (!password) {
        setErrorMessage('Password is required.');
        return;
      }

      setIsSubmitting(true);
      const { error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password,
      });
      setIsSubmitting(false);

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      navigate('/app');
    })();
  };

  const handleSignup = () => {
    void (async () => {
      setErrorMessage(null);
      setInfoMessage(null);

      if (!isEmailValid) {
        setErrorMessage('Please enter a valid email address.');
        return;
      }

      if (!isSignupPasswordValid) {
        setErrorMessage('Password must be at least 8 characters.');
        return;
      }

      if (!isSignupPasswordMatch) {
        setErrorMessage('Passwords do not match.');
        return;
      }

      setIsSubmitting(true);
      const { data, error } = await supabase.auth.signUp({
        email: signupEmail.trim(),
        password: signupPassword,
        options: {
          emailRedirectTo: `${window.location.origin}/login?confirmed=1`,
        },
      });
      setIsSubmitting(false);

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      if (!data.session) {
        setInfoMessage('Account created. We sent a confirmation link to your email. Open that link, then log in.');
        navigate('/login');
        return;
      }

      // If email confirmations are disabled in Supabase, session may be created immediately.
      // Sign out to keep a consistent confirmation-link flow.
      await supabase.auth.signOut();
      setInfoMessage('Account created. Please confirm your email using the link we sent, then log in.');
      navigate('/login');
    })();
  };

  return (
    <div className="min-h-screen bg-white px-4 py-4 sm:px-6 md:px-8">
      <div className="mx-auto w-full max-w-md md:max-w-2xl lg:max-w-3xl bg-white min-h-[calc(100dvh-2rem)] rounded-2xl md:rounded-3xl border border-primary/10 shadow-sm overflow-hidden flex flex-col">
      {/* Dual-Tab Header */}
      <div className="flex border-b-2 border-gray-200">
        <button
          onClick={() => setActiveTab('login')}
          className="flex-1 py-4 sm:py-6 text-[16px] sm:text-[18px] font-medium transition-all duration-300 relative"
          style={{
            color: activeTab === 'login' ? '#2E7D32' : '#999',
            minHeight: '64px',
          }}
        >
          ဝင်ရောက်ရန်
          {activeTab === 'login' && (
            <motion.div
              layoutId="activeTab"
              className="absolute bottom-0 left-0 right-0 h-1"
              style={{ backgroundColor: '#2E7D32' }}
            />
          )}
        </button>
        <button
          onClick={() => setActiveTab('signup')}
          className="flex-1 py-4 sm:py-6 text-[16px] sm:text-[18px] font-medium transition-all duration-300 relative"
          style={{
            color: activeTab === 'signup' ? '#2E7D32' : '#999',
            minHeight: '64px',
          }}
        >
          စာရင်းသွင်းရန်
          {activeTab === 'signup' && (
            <motion.div
              layoutId="activeTab"
              className="absolute bottom-0 left-0 right-0 h-1"
              style={{ backgroundColor: '#2E7D32' }}
            />
          )}
        </button>
      </div>

      {/* Content Section */}
      <div className="flex-1 px-4 sm:px-6 md:px-8 pt-6 sm:pt-8 pb-6">
        {/* User Icon */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="flex justify-center mb-6"
        >
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center"
            style={{ backgroundColor: '#F5F5DC' }}
          >
            <User className="w-10 h-10" style={{ color: '#2E7D32' }} strokeWidth={2} />
          </div>
        </motion.div>

        {/* Headline */}
        <motion.h2
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-[18px] sm:text-[20px] text-center mb-8"
          style={{ color: '#333' }}
        >
          {activeTab === 'login' ? 'ဆက်လက်လုပ်ဆောင်ရန် ဝင်ရောက်ပါ' : 'အကောင့်အသစ်ဖန်တီးရန်'}
        </motion.h2>

        {activeTab === 'login' && linkConfirmed && (
          <div className="text-sm rounded-lg px-3 py-2 mb-4" style={{ backgroundColor: '#DCFCE7', color: '#166534' }}>
            Email confirmation successful. Please log in with your email and password.
          </div>
        )}

        <motion.button
          type="button"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          onClick={() => navigate('/account-guide')}
          className="mb-6 w-full rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-left text-[14px] sm:text-[15px] text-emerald-800 hover:bg-emerald-100 transition-colors"
        >
          <span className="flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            Gmail / OTP အသုံးပြုနည်း လမ်းညွှန်စာမျက်နှာကို ကြည့်မည်
          </span>
        </motion.button>

        {activeTab === 'login' ? (
          <>
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="mb-5"
            >
              <label className="block text-[16px] mb-2" style={{ color: '#666' }}>Email</label>
              <div className="flex items-center border-2 border-gray-300 rounded-xl overflow-hidden focus-within:border-[#2E7D32] transition-colors">
                <div
                  className="flex items-center px-4 border-r-2 border-gray-300"
                  style={{
                    backgroundColor: '#F5F5DC',
                    minHeight: '56px',
                  }}
                >
                  <Mail className="w-5 h-5" style={{ color: '#2E7D32' }} />
                </div>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="farmer@example.com"
                  className="flex-1 px-4 text-[18px] bg-white outline-none"
                  style={{ minHeight: '56px' }}
                />
              </div>
            </motion.div>

            {/* Password Input */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mb-6"
            >
              <label className="block text-[16px] mb-2" style={{ color: '#666' }}>
                စကားဝှက်
              </label>
              <div className="flex items-center border-2 border-gray-300 rounded-xl overflow-hidden focus-within:border-[#2E7D32] transition-colors">
                <div
                  className="flex items-center px-4"
                  style={{
                    backgroundColor: '#F5F5DC',
                    minHeight: '56px',
                  }}
                >
                  <Lock className="w-5 h-5" style={{ color: '#2E7D32' }} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="flex-1 px-4 text-[18px] bg-white outline-none"
                  style={{ minHeight: '56px' }}
                />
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

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-right mb-6"
            >
              <button className="text-[14px] hover:opacity-70 transition-opacity" style={{ color: '#2E7D32' }}>
                စကားဝှက်မေ့သွားပါသလား?
              </button>
            </motion.div>
          </>
        ) : (
          <>
            <>
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="mb-4"
                >
                  <label className="block text-[16px] mb-2" style={{ color: '#666' }}>
                    Email
                  </label>
                  <div className="flex items-center border-2 border-gray-300 rounded-xl overflow-hidden focus-within:border-[#2E7D32] transition-colors">
                    <div
                      className="flex items-center px-4"
                      style={{
                        backgroundColor: '#F5F5DC',
                        minHeight: '56px',
                      }}
                    >
                      <Mail className="w-5 h-5" style={{ color: '#2E7D32' }} />
                    </div>
                    <input
                      type="email"
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      placeholder="farmer@example.com"
                      className="flex-1 px-4 text-[18px] bg-white outline-none"
                      style={{ minHeight: '56px' }}
                    />
                  </div>
                </motion.div>

                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.25 }}
                  className="mb-4"
                >
                  <label className="block text-[16px] mb-2" style={{ color: '#666' }}>
                    Password
                  </label>
                  <div className="flex items-center border-2 border-gray-300 rounded-xl overflow-hidden focus-within:border-[#2E7D32] transition-colors">
                    <div
                      className="flex items-center px-4"
                      style={{
                        backgroundColor: '#F5F5DC',
                        minHeight: '56px',
                      }}
                    >
                      <Lock className="w-5 h-5" style={{ color: '#2E7D32' }} />
                    </div>
                    <input
                      type={showSignupPassword ? 'text' : 'password'}
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      placeholder="At least 8 characters"
                      className="flex-1 px-4 text-[18px] bg-white outline-none"
                      style={{ minHeight: '56px' }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowSignupPassword(!showSignupPassword)}
                      className="px-4 hover:opacity-70 transition-opacity"
                      style={{ minHeight: '56px' }}
                    >
                      {showSignupPassword ? (
                        <EyeOff className="w-5 h-5" style={{ color: '#666' }} />
                      ) : (
                        <Eye className="w-5 h-5" style={{ color: '#666' }} />
                      )}
                    </button>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="mb-5"
                >
                  <label className="block text-[16px] mb-2" style={{ color: '#666' }}>
                    Confirm Password
                  </label>
                  <div className="flex items-center border-2 border-gray-300 rounded-xl overflow-hidden focus-within:border-[#2E7D32] transition-colors">
                    <div
                      className="flex items-center px-4"
                      style={{
                        backgroundColor: '#F5F5DC',
                        minHeight: '56px',
                      }}
                    >
                      <Lock className="w-5 h-5" style={{ color: '#2E7D32' }} />
                    </div>
                    <input
                      type={showConfirmSignupPassword ? 'text' : 'password'}
                      value={confirmSignupPassword}
                      onChange={(e) => setConfirmSignupPassword(e.target.value)}
                      placeholder="Repeat password"
                      className="flex-1 px-4 text-[18px] bg-white outline-none"
                      style={{ minHeight: '56px' }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmSignupPassword(!showConfirmSignupPassword)}
                      className="px-4 hover:opacity-70 transition-opacity"
                      style={{ minHeight: '56px' }}
                    >
                      {showConfirmSignupPassword ? (
                        <EyeOff className="w-5 h-5" style={{ color: '#666' }} />
                      ) : (
                        <Eye className="w-5 h-5" style={{ color: '#666' }} />
                      )}
                    </button>
                  </div>
                </motion.div>
              </>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="rounded-xl p-4 mb-6"
              style={{ backgroundColor: '#F5F5DC' }}
            >
              <p className="text-[14px] text-center" style={{ color: '#666' }}>
                စာရင်းသွင်းခြင်းဖြင့် သင်သည် ကျွန်ုပ်တို့၏ ဝန်ဆောင်မှုစည်းမျဉ်းနှင့် ကိုယ်ရေးကိုယ်တာမူဝါဒကို သဘောတူပါသည်။
              </p>
            </motion.div>
          </>
        )}

        {infoMessage && (
          <div className="text-sm rounded-lg px-3 py-2 mb-4" style={{ backgroundColor: '#DCFCE7', color: '#166534' }}>
            {infoMessage}
          </div>
        )}

        {errorMessage && (
          <div className="text-sm rounded-lg px-3 py-2 mb-4" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}>
            {errorMessage}
          </div>
        )}
      </div>

      {/* Bottom Button */}
      <div className="px-4 sm:px-6 md:px-8 pb-6 sm:pb-8">
        <motion.button
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          onClick={activeTab === 'login' ? handleLogin : handleSignup}
          disabled={!canSubmit || isSubmitting}
          className="w-full rounded-2xl text-[17px] sm:text-[20px] text-white shadow-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            backgroundColor: '#2E7D32',
            minHeight: '64px',
          }}
        >
          {isSubmitting
            ? activeTab === 'signup'
              ? 'Creating Account...'
              : 'Signing in...'
            : activeTab === 'login'
              ? 'ဝင်ရောက်ရန်'
              : 'စာရင်းသွင်းရန်'}
        </motion.button>
      </div>
      </div>
    </div>
  );
}
