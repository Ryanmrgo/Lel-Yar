import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { clearPendingAuthFlow } from '../../lib/authFlow';

const myanmarRegions = [
  'Yangon Region',
  'Mandalay Region',
  'Sagaing Region',
  'Magway Region',
  'Bago Region',
  'Ayeyarwady Region',
  'Tanintharyi Region',
  'Mon State',
  'Kayin State',
  'Shan State',
  'Kachin State',
  'Kayah State',
  'Chin State',
  'Rakhine State',
];

export function CreateProfile() {
  const { user, refreshProfile } = useAuth();
  const [name, setName] = useState('');
  const [contactValue] = useState(user?.phone ?? user?.email ?? '');
  const isEmailContact = Boolean(user?.email && !user?.phone);
  const [gender, setGender] = useState<string>('');
  const [ageRange, setAgeRange] = useState<string>('');
  const [region, setRegion] = useState<string>('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSubmit = async () => {
    if (!user || !name || !gender || !ageRange || !region) return;

    setErrorMessage(null);
    setIsSubmitting(true);

    const { error } = await supabase.from('profiles').upsert({
      id: user.id,
      phone_number: user.phone ?? user.email ?? contactValue,
      full_name: name,
      gender,
      age_range: ageRange,
      region,
    });

    setIsSubmitting(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    await refreshProfile();
    clearPendingAuthFlow();
    navigate('/app');
  };

  const isFormValid = name && gender && ageRange && region;

  return (
    <div className="h-full bg-white px-4 py-4 sm:px-6 md:px-8">
      <div className="mx-auto w-full max-w-md md:max-w-2xl lg:max-w-3xl bg-white h-full rounded-2xl md:rounded-3xl border border-primary/10 shadow-sm overflow-hidden flex flex-col">
      {/* Header */}
      <div
        className="px-4 sm:px-6 md:px-8 pt-8 sm:pt-12 pb-6 text-white"
        style={{ backgroundColor: '#2E7D32' }}
      >
        <motion.h1
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-[24px] sm:text-[28px] mb-2"
        >
          Create Your Profile
        </motion.h1>
        <motion.p
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-[16px] opacity-90"
        >
          Help us personalize your experience
        </motion.p>
      </div>

      {/* Scrollable Form Content */}
      <div className="flex-1 overflow-y-auto pb-24 sm:pb-28">
        <div className="px-4 sm:px-6 md:px-8 py-6 space-y-7 sm:space-y-8">
          {/* Name Input */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <label className="block text-[16px] sm:text-[18px] mb-3" style={{ color: '#2E7D32' }}>
              Full Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full px-4 sm:px-5 py-4 sm:py-5 text-[16px] sm:text-[18px] border-2 border-gray-300 rounded-2xl outline-none focus:border-[#2E7D32] transition-colors bg-gray-50"
              style={{ minHeight: '60px' }}
            />
          </motion.div>

          {/* Contact (Verified) */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <label className="block text-[16px] sm:text-[18px] mb-3" style={{ color: '#2E7D32' }}>
              {isEmailContact ? 'Email' : 'Phone Number'}
            </label>
            <div className="relative">
              <input
                type={isEmailContact ? 'email' : 'tel'}
                value={contactValue}
                disabled
                title={isEmailContact ? 'Verified email' : 'Verified phone number'}
                aria-label={isEmailContact ? 'Verified email' : 'Verified phone number'}
                className="w-full px-4 sm:px-5 py-4 sm:py-5 pr-12 sm:pr-14 text-[16px] sm:text-[18px] border-2 rounded-2xl outline-none bg-gray-100 text-gray-700"
                style={{
                  minHeight: '60px',
                  borderColor: '#2E7D32',
                }}
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2">
                <CheckCircle
                  className="w-7 h-7"
                  style={{ color: '#2E7D32' }}
                  fill="#E8F5E9"
                />
              </div>
            </div>
            <p className="text-[14px] text-gray-500 mt-2 px-2">
              ✓ Verified
            </p>
          </motion.div>

          {/* Gender Selection */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <label className="block text-[16px] sm:text-[18px] mb-4" style={{ color: '#2E7D32' }}>
              Gender *
            </label>
            <div className="space-y-3">
              {['Male', 'Female', 'Prefer not to say'].map((option) => (
                <button
                  key={option}
                  onClick={() => setGender(option)}
                  className="w-full flex items-center gap-4 px-6 py-5 border-2 rounded-2xl transition-all"
                  style={{
                    borderColor: gender === option ? '#2E7D32' : '#D1D5DB',
                    backgroundColor: gender === option ? '#F0F9F4' : 'white',
                  }}
                >
                  {/* Radio Button */}
                  <div
                    className="w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0"
                    style={{
                      borderColor: gender === option ? '#2E7D32' : '#D1D5DB',
                    }}
                  >
                    {gender === option && (
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: '#2E7D32' }}
                      />
                    )}
                  </div>
                  <span
                    className="text-[16px] sm:text-[18px]"
                    style={{ color: gender === option ? '#2E7D32' : '#374151' }}
                  >
                    {option}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>

          {/* Age Range Selection */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <label className="block text-[16px] sm:text-[18px] mb-4" style={{ color: '#2E7D32' }}>
              Age Range *
            </label>
            <div className="grid grid-cols-2 gap-3">
              {['16-25', '26-30', '31-40', '40+'].map((range) => (
                <button
                  key={range}
                  onClick={() => setAgeRange(range)}
                  className="px-4 sm:px-6 py-4 sm:py-5 border-2 rounded-2xl text-[16px] sm:text-[18px] transition-all"
                  style={{
                    borderColor: ageRange === range ? '#2E7D32' : '#D1D5DB',
                    backgroundColor: ageRange === range ? '#2E7D32' : 'white',
                    color: ageRange === range ? 'white' : '#374151',
                  }}
                >
                  {range}
                </button>
              ))}
            </div>
          </motion.div>

          {/* Region Dropdown */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            <label className="block text-[16px] sm:text-[18px] mb-4" style={{ color: '#2E7D32' }}>
              State/Region *
            </label>
            
            {/* Dropdown Button */}
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="w-full flex items-center justify-between px-5 py-5 border-2 rounded-2xl transition-colors bg-gray-50"
              style={{
                minHeight: '60px',
                borderColor: isDropdownOpen ? '#2E7D32' : '#D1D5DB',
              }}
            >
              <span className="text-[16px] sm:text-[18px]" style={{ color: region ? '#2E7D32' : '#9CA3AF' }}>
                {region || 'Select your region'}
              </span>
              <ChevronDown
                className="w-6 h-6 transition-transform"
                style={{
                  color: '#2E7D32',
                  transform: isDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                }}
              />
            </button>

            {/* Dropdown List */}
            <AnimatePresence>
              {isDropdownOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div
                    className="mt-2 border-2 rounded-2xl overflow-hidden max-h-80 overflow-y-auto"
                    style={{ borderColor: '#2E7D32' }}
                  >
                    {myanmarRegions.map((regionOption, index) => (
                      <button
                        key={regionOption}
                        onClick={() => {
                          setRegion(regionOption);
                          setIsDropdownOpen(false);
                        }}
                        className="w-full px-4 sm:px-5 py-4 text-left text-[16px] sm:text-[18px] border-b border-gray-200 last:border-b-0 transition-colors hover:bg-gray-50"
                        style={{
                          backgroundColor:
                            region === regionOption
                              ? '#F0F9F4'
                              : regionOption === 'Mandalay Region' && !region
                              ? '#E8F5E9'
                              : 'white',
                          color:
                            region === regionOption || (regionOption === 'Mandalay Region' && !region)
                              ? '#2E7D32'
                              : '#374151',
                        }}
                      >
                        {regionOption}
                        {region === regionOption && (
                          <CheckCircle
                            className="inline-block w-5 h-5 ml-2"
                            style={{ color: '#2E7D32' }}
                          />
                        )}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {errorMessage && (
            <div className="text-sm rounded-lg px-3 py-2" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}>
              {errorMessage}
            </div>
          )}

          {/* Additional spacing at bottom for scrolling */}
          <div className="h-8" />
        </div>
      </div>

      {/* Fixed Bottom Button */}
      <div
        className="sticky bottom-0 px-4 sm:px-6 md:px-8 py-4 sm:py-6 bg-white border-t-2 border-gray-100"
        style={{ boxShadow: '0 -4px 6px -1px rgba(0, 0, 0, 0.05)' }}
      >
        <motion.button
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.7 }}
          onClick={handleSubmit}
          disabled={!isFormValid || isSubmitting}
          className="w-full py-4 sm:py-6 rounded-2xl text-[17px] sm:text-[20px] text-white shadow-xl hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            backgroundColor: '#2E7D32',
            minHeight: '64px',
          }}
        >
          {isSubmitting ? 'Saving Profile...' : 'Complete Registration'}
        </motion.button>
      </div>
      </div>
    </div>
  );
}
