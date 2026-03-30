import { Shield, Lock, Trash2, Eye, Database, FileText, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';

export function PrivacyCenter() {
  return (
    <div className="flex flex-col h-full bg-background overflow-y-auto pb-24 md:pb-28">
      {/* Header */}
      <div className="bg-primary text-primary-foreground px-4 py-5 pb-7 sm:px-6 md:px-8 lg:px-10 md:py-6 md:pb-8 rounded-b-[2rem] shadow-lg">
        <h1 className="text-[24px] sm:text-[28px] md:text-[30px] mb-1">ကိုယ်ရေးကိုယ်တာ လုံခြုံမှုစင်တာ</h1>
        <p className="text-[15px] sm:text-[18px] opacity-90">သင့်ဒေတာနှင့် ကိုယ်ရေးကိုယ်တာ ထိန်းချုပ်ပါ</p>
      </div>

      {/* Content */}
      <div className="flex-1 px-4 py-5 sm:px-6 md:px-8 lg:px-10 md:py-6 space-y-6 w-full max-w-5xl mx-auto">
        {/* Privacy Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-accent to-primary rounded-3xl shadow-lg p-6 text-white"
        >
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <Shield className="w-8 h-8" />
            </div>
            <div>
              <p className="text-[14px] opacity-90">ကိုယ်ရေးကိုယ်တာ အခြေအနေ</p>
              <p className="text-[24px] mb-1">ကာကွယ်ထားသည်</p>
              <p className="text-[14px] opacity-90">နောက်ဆုံးမွမ်းမံသည်: ယနေ့ မနက် ၁၀:၃၀</p>
            </div>
          </div>
        </motion.div>

        {/* Primary Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-4"
        >
          {/* Anonymize Data Button */}
          <button className="w-full bg-card rounded-3xl shadow-lg border-2 border-primary/20 p-6 text-left">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-accent/10 rounded-2xl flex items-center justify-center flex-shrink-0">
                <Eye className="w-7 h-7 text-accent" />
              </div>
              <div className="flex-1">
                <h3 className="text-[20px] mb-1">ကျွန်ုပ်၏ဒေတာကို အမည်ဖျောက်ထားမည်</h3>
                <p className="text-[14px] text-muted-foreground">
                  သိမ်းဆည်းထားသော မှတ်တမ်းများမှ ကိုယ်ရေးကိုယ်တာ အချက်အလက်များကို ဖယ်ရှားပါ
                </p>
              </div>
            </div>
          </button>

          {/* Delete History Button */}
          <button className="w-full bg-card rounded-3xl shadow-lg border-2 border-destructive/20 p-6 text-left">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-destructive/10 rounded-2xl flex items-center justify-center flex-shrink-0">
                <Trash2 className="w-7 h-7 text-destructive" />
              </div>
              <div className="flex-1">
                <h3 className="text-[20px] mb-1">ဒေသတွင်း မှတ်တမ်း ဖျက်မည်</h3>
                <p className="text-[14px] text-muted-foreground">
                  ဒေသတွင်း သိမ်းဆည်းထားသော စစ်ဆေးမှုနှင့် လှုပ်ရှားမှု ဒေတာအားလုံးကို ရှင်းလင်းပါ
                </p>
              </div>
            </div>
          </button>
        </motion.div>

        {/* Data Usage Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card rounded-3xl shadow-lg border-2 border-primary/20 p-6"
        >
          <h3 className="text-[22px] mb-5 flex items-center gap-2">
            <Database className="w-7 h-7 text-primary" />
            ဒေတာအသုံးပြုမှု
          </h3>
          <div className="space-y-4">
            {[
              { type: 'သီးနှံစစ်ဆေးမှုများ', amount: '၄၂ ပုံများ', status: 'ဒေသတွင်းသာ' },
              { type: 'ရာသီဥတုဒေတာ', amount: '၇ ရက်', status: 'အမည်ဖျောက်' },
              { type: 'စျေးကွက်ဈေးနှုန်း', amount: '၃၀ ရက်', status: 'အများသုံးဒေတာ' },
              { type: 'သင်ယူမှု တိုးတက်မှု', amount: '၈ သင်တန်းများ', status: 'ဒေသတွင်းသာ' },
            ].map((item, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 bg-secondary/30 rounded-2xl"
              >
                <div>
                  <p className="text-[18px]">{item.type}</p>
                  <p className="text-[14px] text-muted-foreground">{item.amount}</p>
                </div>
                <span className="px-4 py-2 bg-accent/20 text-accent rounded-full text-[14px]">
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* UNDP Privacy Principles */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-accent/10 rounded-3xl border-2 border-accent/30 p-6"
        >
          <div className="flex items-start gap-3 mb-4">
            <Lock className="w-6 h-6 text-accent flex-shrink-0 mt-1" />
            <div>
              <h3 className="text-[20px] mb-2">ကုလသမဂ္ဂ ကိုယ်ရေးကိုယ်တာ မူဝါဒများ</h3>
              <p className="text-[14px] text-muted-foreground leading-relaxed">
                ဤအက်ပ်သည် ကျေးလက်ရပ်ရွာ အသိုင်းအဝိုင်းများအတွက် UNDP ဒေတာကာကွယ်ရေး လမ်းညွှန်ချက်များကို လိုက်နာပါသည်
              </p>
            </div>
          </div>
          
          <div className="space-y-3">
            {[
              'ဒေတာအားလုံးကို သင့်စက်ပစ္စည်းတွင် ဒေသတွင်းသာ လုပ်ဆောင်သည်',
              'သဘောတူညီချက်မရှိဘဲ ကိုယ်ရေးကိုယ်တာ အချက်အလက်များ မျှဝေခြင်းမရှိပါ',
              'ဒေတာစုဆောင်းမှု လုပ်ထုံးလုပ်နည်းများ ပွင့်လင်းမြင်သာမှု',
              'သင့်ဒေတာကို ဖျက်ရန် သို့မဟုတ် အမည်ဖျောက်ရန် အခွင့်အရေး',
            ].map((principle, index) => (
              <div key={index} className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                <p className="text-[16px]">{principle}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Privacy Policy */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-card rounded-3xl shadow-lg border-2 border-primary/20 p-6"
        >
          <button className="w-full flex items-center gap-4">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
              <FileText className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1 text-left">
              <p className="text-[18px]">ကိုယ်ရေးကိုယ်တာမူဝါဒ အပြည့်အစုံ ကြည့်ရှုမည်</p>
              <p className="text-[14px] text-muted-foreground">
                ဒေတာကာကွယ်ရေးအကြောင်း ပိုမိုလေ့လာပါ
              </p>
            </div>
          </button>
        </motion.div>
      </div>
    </div>
  );
}