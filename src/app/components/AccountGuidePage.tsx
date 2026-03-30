import { ArrowRight, AlertTriangle, Mail, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router';

export function AccountGuidePage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-lime-50 to-amber-50 px-4 py-6 sm:px-6 md:px-8 md:py-8">
      <div className="mx-auto w-full max-w-6xl">
        <header className="mb-6 rounded-2xl border border-emerald-200 bg-white/90 p-5 shadow-sm sm:p-6 md:mb-8">
          <div className="flex items-start gap-3">
            <div className="mt-1 rounded-xl bg-emerald-100 p-2 text-emerald-700">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-semibold leading-tight text-emerald-800 sm:text-2xl md:text-3xl">
                အကောင့်အသစ် ပြုလုပ်နည်းနှင့် ဝင်ရောက်နည်း
              </h1>
            </div>
          </div>
        </header>

        <section className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
          <article className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="mb-4 text-lg font-semibold text-emerald-800 sm:text-xl">
              Gmail အကောင့်အသစ် ဖွင့်နည်း
            </h2>
            <ol className="space-y-3 text-[15px] leading-7 text-stone-800 sm:text-base">
              <li>၁။ ဖုန်းထဲမှ Gmail အက်ပ်ကိုဖွင့်၍ အပေါ်ထောင့်ရှိ Profile &gt; Add another account &gt; Google ကိုရွေးပါ။</li>
              <li>၂။ Create account &gt; For my personal use ကိုရွေးချယ်ပြီး မိမိအမည်ကို ထည့်ပါ။</li>
              <li>၃။ မွေးသက္ကရာဇ်နှင့် ကျား/မ ရွေးချယ်ပြီး ကြိုက်နှစ်သက်ရာ အီးမေးလ်လိပ်စာတစ်ခုကို ရွေးပါ (သို့) အသစ်ဖန်တီးပါ။</li>
              <li>၄။ မှတ်မိလွယ်မည့် စကားဝှက် (Password) အနည်းဆုံး ၈ လုံးကို သတ်မှတ်ပါ။ (💡 အရေးကြီး။ ။ မမေ့သွားစေရန် ယခုပင် မှတ်စုစာအုပ်ထဲတွင် ချရေးထားပါ။)</li>
              <li>၅။ ဖုန်းနံပါတ်ထည့်သွင်း အတည်ပြုပြီး "I agree" ကိုနှိပ်ပါက အကောင့်ရရှိပါပြီ။</li>
            </ol>
          </article>

          <article className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="mb-4 text-lg font-semibold text-emerald-800 sm:text-xl">
              အကောင့်ဝင်ခြင်း နှင့် OTP စစ်ဆေးနည်း
            </h2>
            <ol className="space-y-3 text-[15px] leading-7 text-stone-800 sm:text-base">
              <li>၁။ ဝက်ဘ်ဆိုက်တွင် မိမိအီးမေးလ်နှင့် စကားဝှက်ကို ထည့်ပြီး "OTP ပေးပို့ရန်" ကိုနှိပ်ပါ။</li>
              <li>၂။ ဝက်ဘ်ဆိုက်ကိုမပိတ်ဘဲ ဖုန်း Home ခလုတ်ကိုနှိပ်ကာ Gmail ထဲသို့သွားပါ။ ရောက်လာသော စာသစ်ထဲမှ ဂဏန်း ၆ လုံးကို မှတ်ထားပါ။</li>
              <li>၃။ ဝက်ဘ်ဆိုက်သို့ ပြန်သွားပြီး ထိုဂဏန်း ၆ လုံးကို မှန်ကန်စွာ ထည့်သွင်းကာ "အတည်ပြုသည် (Verify)" ကိုနှိပ်ပါ။</li>
            </ol>
          </article>
        </section>

        <section className="mt-6 rounded-2xl border border-amber-300 bg-amber-100 p-5 shadow-sm sm:mt-8 sm:p-6">
          <div className="mb-3 flex items-center gap-2 text-amber-900">
            <AlertTriangle className="h-5 w-5" />
            <h3 className="text-base font-bold sm:text-lg">⚠️ တောင်သူဦးကြီးများအတွက် အရေးကြီးအကြံပြုချက်</h3>
          </div>
          <div className="space-y-3 text-[15px] font-semibold leading-7 text-amber-950 sm:text-base">
            <p>စကားဝှက်နှင့် OTP ဂဏန်းသည် လျှို့ဝှက်ချက်ဖြစ်၍ မည်သူ့ကိုမျှ မပြောပြပါနှင့်။</p>
            <p>အီးမေးလ်ထဲတွင် OTP စာကို မတွေ့ပါက Spam (အမှိုက်ပုံး) သို့မဟုတ် All Mail တွင် ဝင်ရောက်ရှာဖွေပါ။</p>
          </div>
        </section>

        <div className="mt-6 flex justify-center sm:mt-8">
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="inline-flex w-full max-w-md items-center justify-center gap-2 rounded-2xl bg-green-700 px-6 py-4 text-base font-semibold text-white shadow-lg transition hover:bg-green-800 focus:outline-none focus:ring-4 focus:ring-green-300 sm:text-lg"
          >
            <ShieldCheck className="h-5 w-5" />
            အကောင့်ဝင်ရန် ဆက်သွားမည်
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}