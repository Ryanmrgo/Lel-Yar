import { motion } from 'motion/react';
import { ArrowRight, Sprout, Sun } from 'lucide-react';
import { useNavigate } from 'react-router';

export function WelcomePage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-lime-50 to-amber-50 px-4 py-5 sm:px-6 md:px-8">
      <div className="mx-auto flex min-h-[calc(100dvh-2.5rem)] w-full max-w-md flex-col items-center justify-between rounded-3xl border border-emerald-200 bg-white/95 p-6 shadow-sm sm:max-w-2xl sm:p-8 md:max-w-3xl">
        <div className="w-full" />

        <div className="w-full text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45 }}
            className="mx-auto mb-6 flex h-36 w-36 items-center justify-center rounded-full bg-emerald-100 sm:h-44 sm:w-44"
          >
            <div className="relative text-emerald-700">
              <Sprout className="h-20 w-20 sm:h-24 sm:w-24" strokeWidth={1.8} />
              <Sun className="absolute -right-4 -top-3 h-8 w-8 text-amber-500" strokeWidth={1.8} />
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-3 text-[28px] leading-tight text-emerald-800 sm:text-[36px]"
          >
            Lel Yar မှ ကြိုဆိုပါတယ်
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18 }}
            className="mx-auto max-w-xl text-[15px] leading-relaxed text-stone-700 sm:text-[18px]"
          >
            တောင်သူဦးကြီးများအတွက် ရာသီဥတုခန့်မှန်းချက်၊ AI အကြံပေးနှင့် စျေးကွက်အချက်အလက်များကို တစ်နေရာတည်းတွင် အသုံးပြုနိုင်ပါသည်။
          </motion.p>
        </div>

        <div className="w-full max-w-md">
          <motion.button
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.28 }}
            type="button"
            onClick={() => navigate('/onboarding')}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-green-700 px-6 py-4 text-[17px] text-white shadow-lg transition hover:bg-green-800"
          >
            စတင်လေ့လာမည်
            <ArrowRight className="h-5 w-5" />
          </motion.button>
        </div>
      </div>
    </div>
  );
}