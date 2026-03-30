import { Heart, MessageCircle, Share2, Camera, Users, Plus, MapPin } from 'lucide-react';
import { useState } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useLanguage } from '../contexts/LanguageContext';
import { LanguageSwitch } from './LanguageSwitch';

interface Post {
  id: number;
  author: string;
  location: string;
  timeAgo: string;
  timeAgoEn: string;
  content: string;
  contentEn: string;
  image?: string;
  likes: number;
  comments: number;
  isLiked: boolean;
  category: string;
  categoryEn: string;
}

const mockPosts: Post[] = [
  {
    id: 1,
    author: 'ဦးမောင်မောင်',
    location: 'မန္တလေးတိုင်း',
    timeAgo: '၂ နာရီက',
    timeAgoEn: '2 hours ago',
    content: 'ဤနှစ်ရာသီတွင် ပဲစင်းစိုက်ပျိုးမှုက ကောင်းမွန်လှပါသည်။ သဘာဝစိုက်ပျိုးရေး နည်းလမ်းများကို အသုံးပြု၍ အထွက်နှုန်း ၃၀% တိုးများလာခဲ့သည်။',
    contentEn: 'This season\'s pulse harvest has been excellent. Using organic farming methods, we achieved a 30% increase in yield.',
    image: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=800',
    likes: 45,
    comments: 12,
    isLiked: false,
    category: 'အောင်မြင်မှုပုံပြင်',
    categoryEn: 'Success Story',
  },
  {
    id: 2,
    author: 'ဒေါ်ခင်ခင်',
    location: 'စစ်ကိုင်းတိုင်း',
    timeAgo: '၅ နာရီက',
    timeAgoEn: '5 hours ago',
    content: 'ကျွန်မ၏ ဆန်ပင်များတွင် အဝါရောင် အစက်အပြောက်များ ပေါ်လာသည်။ ဤအခြေအနေကို မည်သို့ကုသရမည်နည်း? သင်တို့၏ အကြံပြုချက်များ လိုအပ်ပါသည်။',
    contentEn: 'My rice plants are showing yellow spots. How should I treat this condition? I need your advice.',
    image: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=800',
    likes: 23,
    comments: 18,
    isLiked: true,
    category: 'မေးခွန်း',
    categoryEn: 'Question',
  },
  {
    id: 3,
    author: 'ဦးအောင်ကျော်',
    location: 'ပဲခူးတိုင်း',
    timeAgo: '၁ ရက်က',
    timeAgoEn: '1 day ago',
    content: 'မုတ်သုန်ရာသီ မတိုင်မီ ရေနုတ်စနစ် ပြင်ဆင်ထားရန် မမေ့ပါနှင့်။ ကျွန်ုပ်၏ စိုက်ခင်းတွင် ရိုးရှင်းသော ရေနုတ်စာနစ်ကို တည်ဆောက်ထားပါသည်။',
    contentEn: 'Don\'t forget to prepare drainage systems before monsoon season. I\'ve set up a simple drainage system on my farm.',
    image: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=800',
    likes: 67,
    comments: 24,
    isLiked: false,
    category: 'အကြံပြုချက်',
    categoryEn: 'Advice',
  },
  {
    id: 4,
    author: 'ဦးသန်းထွန်း',
    location: 'ရန်ကုန်တိုင်း',
    timeAgo: '၂ ရက်က',
    timeAgoEn: '2 days ago',
    content: 'စျေးကွက်တွင် ပြောင်းဈေးနှုန်း မြင့်တက်လာနေပါသည်။ ယခုအချိန်သည် ရောင်းချရန် အကောင်းဆုံးအချိန် ဖြစ်နိုင်ပါသည်။',
    contentEn: 'Corn prices are rising in the market. This might be the best time to sell.',
    likes: 89,
    comments: 31,
    isLiked: true,
    category: 'စျေးကွက်သတင်း',
    categoryEn: 'Market News',
  },
];

export function Community() {
  const [posts, setPosts] = useState(mockPosts);
  const [activeFilter, setActiveFilter] = useState('အားလုံး');
  const { t, language } = useLanguage();

  const filters = [
    t({ en: 'All', mm: 'အားလုံး' }),
    t({ en: 'Questions', mm: 'မေးခွန်း' }),
    t({ en: 'Advice', mm: 'အကြံပြုချက်' }),
    t({ en: 'Success Stories', mm: 'အောင်မြင်မှုပုံပြင်' }),
    t({ en: 'Market News', mm: 'စျေးကွက်သတင်း' }),
  ];

  const handleLike = (postId: number) => {
    setPosts(
      posts.map((post) =>
        post.id === postId
          ? {
              ...post,
              isLiked: !post.isLiked,
              likes: post.isLiked ? post.likes - 1 : post.likes + 1,
            }
          : post
      )
    );
  };

  return (
    <div className="flex flex-col h-full bg-background overflow-y-auto pb-24 md:pb-28">
      {/* Header */}
      <div className="bg-primary text-primary-foreground px-4 py-5 pb-7 sm:px-6 md:px-8 lg:px-10 md:py-6 md:pb-8 rounded-b-[2rem] shadow-lg">
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-3 flex-1">
            <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <Users className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-[24px] sm:text-[28px] md:text-[30px] mb-1">{t({ en: 'Farmer Community', mm: 'လယ်သမားလူမှုကွန်ယက်' })}</h1>
              <p className="text-[15px] sm:text-[18px] opacity-90">
                {t({ en: 'Share & Learn Together', mm: 'အတွေ့အကြုံများ မျှဝေပြီး သင်ယူပါ' })}
              </p>
            </div>
          </div>
          <LanguageSwitch />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 w-full max-w-5xl mx-auto">
        {/* Filters */}
        <div className="sticky top-0 bg-background z-30 px-4 pt-4 pb-3 border-b border-primary/10">
          <Link
            to="/app/expert-consultation"
            className="mb-3 inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2.5 text-[14px] text-white shadow-sm transition hover:bg-emerald-700"
          >
            <MessageCircle className="w-4 h-4" />
            {t({ en: 'Consult Expert', mm: 'ကျွမ်းကျင်ပညာရှင်နှင့် ဆွေးနွေးမည်' })}
          </Link>
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {filters.map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`px-4 sm:px-5 py-2 rounded-full text-[14px] sm:text-[16px] whitespace-nowrap transition-colors ${
                  activeFilter === filter
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-card text-foreground border-2 border-primary/20'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {/* Posts Feed */}
        <div className="px-4 py-4 space-y-4">
          {posts.map((post, index) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-card rounded-3xl shadow-lg border-2 border-primary/20 overflow-hidden"
            >
              {/* Post Header */}
              <div className="p-5 pb-3">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                      <span className="text-[20px]">👨‍🌾</span>
                    </div>
                    <div>
                      <p className="text-[18px]">{post.author}</p>
                      <div className="flex items-center gap-2 text-[14px] text-muted-foreground">
                        <MapPin className="w-4 h-4" />
                        <span>{post.location}</span>
                        <span>•</span>
                        <span>{language === 'en' ? post.timeAgoEn : post.timeAgo}</span>
                      </div>
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-accent/20 text-accent rounded-full text-[12px]">
                    {language === 'en' ? post.categoryEn : post.category}
                  </span>
                </div>

                {/* Post Content */}
                <p className="text-[16px] leading-relaxed mb-3">
                  {language === 'en' ? post.contentEn : post.content}
                </p>
              </div>

              {/* Post Image */}
              {post.image && (
                <div className="w-full aspect-video bg-secondary/30">
                  <ImageWithFallback
                    src={post.image}
                    alt={`${post.author} ${t({ en: 'post', mm: '၏ ပို့စ်' })}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Post Actions */}
              <div className="p-5 pt-4 flex items-center justify-between border-t border-primary/10">
                <div className="flex items-center gap-6">
                  <button
                    onClick={() => handleLike(post.id)}
                    className="flex items-center gap-2 text-[16px] group"
                  >
                    <Heart
                      className={`w-6 h-6 transition-colors ${
                        post.isLiked
                          ? 'fill-destructive text-destructive'
                          : 'text-muted-foreground group-hover:text-destructive'
                      }`}
                    />
                    <span className={post.isLiked ? 'text-destructive' : 'text-muted-foreground'}>
                      {post.likes}
                    </span>
                  </button>
                  <button className="flex items-center gap-2 text-[16px] text-muted-foreground hover:text-primary transition-colors">
                    <MessageCircle className="w-6 h-6" />
                    <span>{post.comments}</span>
                  </button>
                </div>
                <button
                  className="text-muted-foreground hover:text-primary transition-colors"
                  aria-label={t({ en: 'Share post', mm: 'ပို့စ်မျှဝေရန်' })}
                >
                  <Share2 className="w-6 h-6" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Community Guidelines */}
        <div className="px-4 pb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-accent/10 rounded-2xl border-2 border-accent/30 p-5"
          >
            <p className="text-[16px] text-foreground leading-relaxed">
              <strong>{t({ en: 'Community Guidelines:', mm: 'လူမှုကွန်ယက် လမ်းညွှန်ချက်များ:' })}</strong>{' '}
              {t({ 
                en: 'Interact with respect. Share your experiences and learn from others. Remember we are all learning together.', 
                mm: 'အပြန်အလှန် လေးစားမှုဖြင့် ဆက်သွယ်ပါ။ သင့်အတွေ့အကြုံများကို မျှဝေပြီး အခြားသူများထံမှ သင်ယူပါ။ အားလုံးသည် သင်ယူနေဆဲ ဖြစ်ကြောင်း သတိရပါ။' 
              })}
            </p>
          </motion.div>
        </div>
      </div>

      {/* Floating Create Post Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-24 md:bottom-28 right-4 sm:right-6 md:right-8 lg:right-10 w-14 h-14 sm:w-16 sm:h-16 bg-accent text-white rounded-full shadow-2xl flex items-center justify-center z-50"
        aria-label={t({ en: 'Create New Post', mm: 'ပို့စ်အသစ်တင်မည်' })}
      >
        <Plus className="w-7 h-7 sm:w-8 sm:h-8" />
      </motion.button>
    </div>
  );
}