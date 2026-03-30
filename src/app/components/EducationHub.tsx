import { useState } from 'react';
import { BookOpen, ChevronLeft, Clock3, Sparkles, Tag } from 'lucide-react';
import { useNavigate } from 'react-router';

type LearningMaterial = {
  id: number;
  title: string;
  imageUrl: string;
  content: string[];
  category: string;
  readingMinutes: number;
  level: 'အခြေခံ' | 'အလယ်အလတ်' | 'အဆင့်မြင့်';
};

const learningMaterials: LearningMaterial[] = [
  {
    id: 1,
    title: 'ရာသီဥတုပြောင်းလဲခြင်းနှင့် စိုက်ပျိုးရေး',
    imageUrl: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=800',
    category: 'ရာသီဥတု',
    readingMinutes: 6,
    level: 'အလယ်အလတ်',
    content: [
      'ရာသီဥတုပြောင်းလဲမှုကြောင့် မိုးရွာချိန်နှင့် အပူချိန်အပြောင်းအလဲများ မတည်ငြိမ်လာပြီး သီးနှံအချိန်ဇယားများကို ပြန်လည်စီမံရန် လိုအပ်လာပါသည်။',
      'စိုက်ပျိုးမည့်မျိုးစေ့ကို ရာသီနှင့်ဒေသအလိုက် ခံနိုင်ရည်မြင့်မျိုးကို ရွေးချယ်ခြင်းသည် အရေးကြီးဆုံးကာကွယ်နည်းတစ်ခုဖြစ်သည်။',
      'မိုးရေထိန်းသိမ်းရေး၊ ရေစီးဆင်းမှုထိန်းချုပ်ရေးနှင့် မြေဆီလွှာအာဟာရတိုးတက်စေသော နည်းလမ်းများကို တပြိုင်နက် လုပ်ဆောင်ပါက အန္တရာယ်လျော့နည်းစေသည်။',
      'ဒေသခံမိုးလေဝသခန့်မှန်းချက်ကို ပုံမှန်ကြည့်ရှုပြီး လုပ်ငန်းစဉ်အချိန်ကို သေးငယ်စွာ ချိန်ညှိနေခြင်းက အထွက်နှုန်းကို ထိန်းသိမ်းပေးနိုင်သည်။',
    ],
  },
  {
    id: 2,
    title: 'စပါးစိုက်ပျိုးနည်း',
    imageUrl: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=800',
    category: 'စပါး',
    readingMinutes: 5,
    level: 'အခြေခံ',
    content: [
      'စပါးစိုက်ပျိုးရာတွင် မျိုးစေ့ရွေးချယ်မှုနှင့် စိုက်ခင်းပြင်ဆင်မှုကို စနစ်တကျလုပ်ဆောင်ခြင်းသည် အခြေခံအောင်မြင်မှုဖြစ်သည်။',
      'အညီအမျှပင်ကြားအကွာအဝေးထားခြင်း၊ ရေထိန်းအမြင့်မှန်ကန်စွာ ထားရှိခြင်းနှင့် ပေါင်းမြက်ထိန်းချုပ်ခြင်းတို့ကို အချိန်မှန်ဆောင်ရွက်ပါ။',
      'ဖျားနာရောဂါနှင့် ပိုးမွှားသက်ရောက်မှုများကို စောစီးစွာသိရှိရန် အပတ်စဉ်ပုံမှန်လှည့်လည်စစ်ဆေးခြင်း လုပ်ပါ။',
      'ရိတ်သိမ်းမီ အစိုဓာတ်အနေအထားကို စစ်ဆေးပြီး သီးနှံအရည်အသွေးမကျဆင်းစေရန် အချိန်မှန်ရိတ်သိမ်းခြင်းကို ဦးစားပေးပါ။',
    ],
  },
  {
    id: 3,
    title: 'မြေသြဇာသုံးစွဲနည်း',
    imageUrl: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=800',
    category: 'မြေဆီလွှာ',
    readingMinutes: 7,
    level: 'အလယ်အလတ်',
    content: [
      'မြေသြဇာကို အကျိုးရှိစွာသုံးရန် မြေဆီလွှာစမ်းသပ်ချက်အပေါ် အခြေခံကာ လိုအပ်သောအာဟာရကို တိတိကျကျထည့်သွင်းရမည်။',
      'အခြေခံသြဇာနှင့် ထပ်ဖြည့်သြဇာကို သီးနှံအဆင့်လိုက် ခွဲဝေထည့်သွင်းခြင်းသည် အာဟာရဆုံးရှုံးမှုကို လျော့နည်းစေသည်။',
      'အလွန်အကျွံသုံးစွဲခြင်းသည် ကုန်ကျစရိတ်တိုးစေပြီး မြေဆီလွှာနှင့် ရေအရည်အသွေးကို ထိခိုက်စေနိုင်သဖြင့် အညွှန်းနှုန်းထားအတိုင်းသာ သုံးစွဲပါ။',
      'သဘာဝမြေသြဇာနှင့် ဓာတုမြေသြဇာကို ညီညွတ်စွာပေါင်းသုံးခြင်းဖြင့် ရေရှည်တည်တံ့သော စိုက်ပျိုးရေးစနစ်ကို တည်ဆောက်နိုင်သည်။',
    ],
  },
  {
    id: 4,
    title: 'ပိုးမွှားကာကွယ်ရေး စနစ်တကျလုပ်ဆောင်နည်း',
    imageUrl: 'https://images.unsplash.com/photo-1598032895397-b9472444bf93?w=800',
    category: 'ပိုးမွှား',
    readingMinutes: 6,
    level: 'အလယ်အလတ်',
    content: [
      'ပိုးမွှားထိန်းချုပ်မှုတွင် ပထမဆုံးအဆင့်မှာ စိုက်ခင်းကို ပုံမှန်လှည့်လည်စစ်ဆေးပြီး လက္ခဏာများကို စောစီးစွာမှတ်တမ်းတင်ခြင်းဖြစ်သည်။',
      'ပိုးကျရောက်မှုနည်းချိန်တွင် သဘာဝနည်းလမ်းများ၊ ပိုးစားကောင်ထိန်းသိမ်းမှုနှင့် စိုက်ခင်းသန့်ရှင်းရေးကို ဦးစားပေးပါ။',
      'ဓာတုဆေးအသုံးပြုရန်လိုအပ်သည့်အခါ အညွှန်းအတိုင်းပမာဏနှင့် အချိန်ကို လိုက်နာကာ ကာကွယ်ရေးပစ္စည်းပြည့်စုံစွာ ဝတ်ဆင်ပါ။',
    ],
  },
  {
    id: 5,
    title: 'ရေချွေတာစိုက်ပျိုးနည်းနှင့် ရေလည်ပတ်ထိန်းချုပ်မှု',
    imageUrl: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800',
    category: 'ရေအရင်းအမြစ်',
    readingMinutes: 5,
    level: 'အခြေခံ',
    content: [
      'ရေချွေတာနည်းများတွင် စိုက်ခင်းအတက်အကျညှိခြင်း၊ ရေထိန်းတံတိုင်းပြုပြင်ခြင်းနှင့် ရေပေးချိန်ဇယားတိကျစွာ ချမှတ်ခြင်း ပါဝင်သည်။',
      'မိုးရေအတွက်ရေကန်အသေးနှင့် ရေပြန်လည်အသုံးပြုစနစ်တည်ဆောက်ပါက ခြောက်သွေ့ရာသီတွင် ရေအခက်အခဲလျော့နည်းစေသည်။',
      'မြေစိုထိုင်းဆကို အပတ်စဉ်တိုင်းတာပြီး လိုအပ်ချက်အတိုင်းသာ ရေပေးခြင်းသည် ကုန်ကျစရိတ်နှင့် ရေဆုံးရှုံးမှုနှစ်မျိုးလုံးကို လျော့ချပေးသည်။',
    ],
  },
  {
    id: 6,
    title: 'စျေးကွက်အချိန်ရွေးချယ်မှုနှင့် ရောင်းချမှုနည်းဗျူဟာ',
    imageUrl: 'https://images.unsplash.com/photo-1471193945509-9ad0617afabf?w=800',
    category: 'စျေးကွက်',
    readingMinutes: 4,
    level: 'အခြေခံ',
    content: [
      'ရောင်းချမည့်အချိန်ကို သတ်မှတ်ရာတွင် နေ့စဉ်ဈေးနှုန်းအတက်အကျ၊ သယ်ယူပို့ဆောင်ခနှင့် သိုလှောင်စရိတ်တို့ကို အတူတကွတွက်ချက်ရမည်။',
      'သီးနှံအရည်အသွေးတူညီအောင် စိစစ်ထုပ်ပိုးခြင်းနှင့် သာမန်စျေးကွက်အပြင် စုပေါင်းရောင်းချရေးလမ်းကြောင်းများကို လေ့လာပါ။',
      'မိမိဒေသရှိ ဝယ်လက်အမျိုးအစားနှင့် လိုအပ်ချက်ကို သိရှိထားခြင်းသည် ဈေးနှုန်းညှိနှိုင်းရာတွင် အားသာချက်ဖြစ်စေသည်။',
    ],
  },
];

export function EducationHub() {
  const navigate = useNavigate();
  const [currentView, setCurrentView] = useState<'list' | 'article'>('list');
  const [selectedArticle, setSelectedArticle] = useState<LearningMaterial | null>(null);

  const featuredArticle = learningMaterials[0];
  const otherArticles = learningMaterials.slice(1);

  return (
    <div className="min-h-screen bg-gray-50">
      {currentView === 'list' && (
        <>
          <header className="sticky top-0 z-30 bg-emerald-600 px-4 py-3 text-white shadow-sm">
            <div className="relative flex items-center justify-center">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="absolute left-0 inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/15"
                aria-label="နောက်သို့"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <h1 className="text-base font-semibold">ပညာပေးစာစောင်များ</h1>
            </div>
          </header>

          <div className="space-y-5 px-4 py-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-emerald-100/70 p-3">
                <div className="mb-1 inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-white">
                  <BookOpen className="h-4 w-4" />
                </div>
                <p className="text-xs text-emerald-900">စာစောင်စုစုပေါင်း</p>
                <p className="text-lg font-bold text-emerald-800">{learningMaterials.length} ခု</p>
              </div>
              <div className="rounded-2xl bg-emerald-100/70 p-3">
                <div className="mb-1 inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-white">
                  <Sparkles className="h-4 w-4" />
                </div>
                <p className="text-xs text-emerald-900">အကြံပြုအဆင့်</p>
                <p className="text-lg font-bold text-emerald-800">အခြေခံ မှ အဆင့်မြင့်</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedArticle(featuredArticle);
                setCurrentView('article');
              }}
              className="w-full overflow-hidden rounded-2xl bg-white text-left shadow-sm"
            >
              <img
                src={featuredArticle.imageUrl}
                alt={featuredArticle.title}
                className="h-48 w-full object-cover"
                loading="lazy"
              />
              <div className="p-4">
                <p className="text-lg font-bold text-emerald-700">{featuredArticle.title}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-emerald-800">
                    <Tag className="h-3.5 w-3.5" />
                    {featuredArticle.category}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-gray-700">
                    <Clock3 className="h-3.5 w-3.5" />
                    {featuredArticle.readingMinutes} မိနစ်
                  </span>
                </div>
              </div>
            </button>

            <div className="grid grid-cols-2 gap-4">
              {otherArticles.map((article) => (
                <button
                  key={article.id}
                  type="button"
                  onClick={() => {
                    setSelectedArticle(article);
                    setCurrentView('article');
                  }}
                  className="overflow-hidden rounded-2xl bg-white text-left shadow-sm"
                >
                  <img
                    src={article.imageUrl}
                    alt={article.title}
                    className="aspect-square w-full object-cover"
                    loading="lazy"
                  />
                  <div className="p-3">
                    <p className="line-clamp-2 text-sm font-semibold text-emerald-700">{article.title}</p>
                    <p className="mt-1 text-xs text-gray-500">{article.category}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {currentView === 'article' && selectedArticle && (
        <>
          <header className="sticky top-0 z-30 bg-emerald-600 px-4 py-3 text-white shadow-sm">
            <div className="relative flex items-center justify-center">
              <button
                type="button"
                onClick={() => {
                  setCurrentView('list');
                  setSelectedArticle(null);
                }}
                className="absolute left-0 inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/15"
                aria-label="နောက်သို့"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <h1 className="text-base font-semibold">စာစောင်ဖတ်ရန်</h1>
            </div>
          </header>

          <img
            src={selectedArticle.imageUrl}
            alt={selectedArticle.title}
            className="h-56 w-full object-cover"
            loading="lazy"
          />

          <h2 className="mt-4 px-4 text-xl font-bold text-emerald-800">{selectedArticle.title}</h2>

          <div className="mt-3 flex flex-wrap gap-2 px-4 text-xs">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-emerald-800">
              <Tag className="h-3.5 w-3.5" />
              {selectedArticle.category}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-gray-700">
              <Clock3 className="h-3.5 w-3.5" />
              ဖတ်ရန် {selectedArticle.readingMinutes} မိနစ်
            </span>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-800">{selectedArticle.level}</span>
          </div>

          <div className="mt-4 px-4 pb-10">
            {selectedArticle.content.map((paragraph, index) => (
              <p key={index} className="mb-4 leading-relaxed text-gray-700">
                {paragraph}
              </p>
            ))}

            <div className="mt-6 rounded-2xl border border-emerald-200 bg-white p-4">
              <p className="mb-2 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800">
                <BookOpen className="h-4 w-4" />
                အဓိကမှတ်ယူရန်
              </p>
              <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed text-gray-700">
                <li>စိုက်ခင်းအခြေအနေကို အပတ်စဉ်မှန်မှန် မှတ်တမ်းတင်ပါ။</li>
                <li>ဒေသအလိုက် သင့်တော်သော နည်းလမ်းကိုသာ ရွေးချယ်အသုံးပြုပါ။</li>
                <li>ကုန်ကျစရိတ်နှင့် အထွက်နှုန်းကို တွဲဖက်တွက်ချက်ပြီး ဆုံးဖြတ်ပါ။</li>
              </ul>
            </div>
          </div>
        </>
      )}
    </div>
  );
}