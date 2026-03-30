import { useMemo, useState } from 'react';
import { Award, BookOpen, Camera, Image as ImageIcon, Mic, Send, ShieldCheck } from 'lucide-react';

const demoExpertProfile = {
  name: 'ဒေါက်တာ မောင်မောင်သိန်း',
  avatar:
    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
  status: 'online',
  badges: ['Certified GAP Trainer', 'Yezin Alumni'],
};

const demoMessages = [
  {
    id: 'm1',
    sender_role: 'expert',
    type: 'text',
    content: 'မင်္ဂလာပါ။ သင့်စိုက်ခင်းအခြေအနေကို ပုံ သို့မဟုတ် အသံဖြင့် ပို့ပေးနိုင်ပါတယ်။',
    timestamp: '9:10 AM',
  },
  {
    id: 'm2',
    sender_role: 'farmer',
    type: 'image',
    content:
      'https://images.unsplash.com/photo-1598032895397-b9472444bf93?auto=format&fit=crop&w=800&q=80',
    timestamp: '9:12 AM',
  },
  {
    id: 'm3',
    sender_role: 'expert',
    type: 'audio',
    content: 'https://interactive-examples.mdn.mozilla.net/media/cc0-audio/t-rex-roar.mp3',
    timestamp: '9:14 AM',
  },
  {
    id: 'm4',
    sender_role: 'expert',
    type: 'snippet',
    content: 'ပိုးကျရောက်မှုမြင့်မားချိန်တွင် ၅ ရက်အတွင်း တစ်ကြိမ် စောင့်ကြည့်၍ ရောဂါရင်းမြစ်ကို ခွဲခြားပါ။',
    timestamp: '9:16 AM',
  },
];

function MessageBubble({ message }) {
  const isFarmer = message.sender_role === 'farmer';

  return (
    <div className={`flex ${isFarmer ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[86%] rounded-2xl px-3 py-2.5 shadow-sm sm:max-w-[70%] ${
          isFarmer
            ? 'bg-emerald-600 text-white'
            : 'border border-gray-200 bg-white text-gray-800'
        }`}
      >
        {message.type === 'text' && <p className="text-sm leading-relaxed">{message.content}</p>}

        {message.type === 'image' && (
          <img
            src={message.content}
            alt="စိုက်ခင်းမှ ပုံ"
            className="h-auto w-full rounded-xl object-cover"
            loading="lazy"
          />
        )}

        {message.type === 'audio' && (
          <audio controls className="w-full" preload="none">
            <source src={message.content} type="audio/mpeg" />
            Your browser does not support audio.
          </audio>
        )}

        {message.type === 'snippet' && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-900">
            <div className="mb-2 flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              <span className="text-xs font-semibold">လယ်ယာလမ်းညွှန်ချက်</span>
            </div>
            <p className="text-sm leading-relaxed">{message.content}</p>
          </div>
        )}

        <p className={`mt-1.5 text-[11px] ${isFarmer ? 'text-emerald-100' : 'text-gray-500'}`}>
          {message.timestamp}
        </p>
      </div>
    </div>
  );
}

export function ExpertConsultationChat({ expertProfile = demoExpertProfile, messages = demoMessages }) {
  const [inputText, setInputText] = useState('');

  const orderedMessages = useMemo(() => {
    return [...messages];
  }, [messages]);

  return (
    <section className="flex h-screen flex-col bg-gray-50">
      <header className="border-b border-emerald-100 bg-white px-4 py-3 shadow-sm">
        <div className="flex items-start gap-3">
          <img
            src={expertProfile.avatar}
            alt={expertProfile.name}
            className="h-12 w-12 rounded-full border border-emerald-100 object-cover"
          />

          <div className="min-w-0 flex-1">
            <p className="truncate text-base font-semibold text-gray-900">{expertProfile.name}</p>
            <div className="mt-1 flex items-center gap-2">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  expertProfile.status === 'online' ? 'bg-emerald-500' : 'bg-gray-400'
                }`}
                aria-hidden="true"
              />
              <span className="text-xs text-gray-600">
                {expertProfile.status === 'online' ? 'Active Now' : 'Offline'}
              </span>
            </div>

            <div className="mt-2 flex flex-wrap gap-1.5">
              {(expertProfile.badges || []).map((badge, index) => (
                <span
                  key={`${badge}-${index}`}
                  className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-800"
                >
                  {index % 2 === 0 ? <Award className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
                  {badge}
                </span>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 space-y-3 overflow-y-auto px-3 py-4 sm:px-4">
        {orderedMessages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
      </main>

      <footer className="border-t border-emerald-100 bg-white px-3 py-2.5 shadow-[0_-4px_20px_rgba(16,185,129,0.08)] sm:px-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="ပုံရိုက်ပြီးပို့မည်"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100"
          >
            <Camera className="h-5 w-5" />
          </button>

          <button
            type="button"
            aria-label="ပုံတင်မည်"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100"
          >
            <ImageIcon className="h-5 w-5" />
          </button>

          <button
            type="button"
            aria-label="အသံဖမ်းမည်"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-white shadow transition hover:bg-emerald-700"
          >
            <Mic className="h-5 w-5" />
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(event) => setInputText(event.target.value)}
            placeholder="စာတိုရေးရန်..."
            className="h-10 flex-1 rounded-full border border-gray-200 bg-gray-50 px-4 text-sm outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
          />

          <button
            type="button"
            aria-label="မက်ဆေ့ချ်ပို့မည်"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-white shadow transition hover:bg-emerald-700"
          >
            <Send className="h-4.5 w-4.5" />
          </button>
        </div>
      </footer>
    </section>
  );
}
