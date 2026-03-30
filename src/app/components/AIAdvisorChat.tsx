import { ArrowLeft, Camera, Mic, Paperclip, Send, Info } from 'lucide-react';
import { useState } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router';
import { useLanguage } from '../contexts/LanguageContext';
import { LanguageSwitch } from './LanguageSwitch';
import { sendChatMessage } from '../../lib/api/chatApi';
import { useAuth } from '../contexts/AuthContext';

interface Message {
  id: number;
  type: 'farmer' | 'ai';
  text: string;
  textEn: string;
  timestamp: string;
  hasExplanation?: boolean;
  explanation?: string;
}

const initialMessages: Message[] = [
  {
    id: 1,
    type: 'ai',
    text: 'မင်္ဂလာပါ! AI စိုက်ပျိုးရေးအကြံပေးကို ကြိုဆိုပါတယ်။ သင့်သီးနှံများအတွက် မည်သို့ကူညီနိုင်မလဲ?',
    textEn: 'Hello! Welcome to AI Agri-Advisor. How can I help you with your crops today?',
    timestamp: '10:30 AM',
  },
];

export function AIAdvisorChat() {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { session } = useAuth();
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [inputText, setInputText] = useState('');
  const [expandedExplanationId, setExpandedExplanationId] = useState<number | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [conversationId, setConversationId] = useState<string | undefined>(undefined);

  const handleSend = async () => {
    if (inputText.trim()) {
      const newMessage: Message = {
        id: messages.length + 1,
        type: 'farmer',
        text: inputText,
        textEn: inputText,
        timestamp: new Date().toLocaleTimeString('en-US', { 
          hour: 'numeric', 
          minute: '2-digit',
          hour12: true 
        }),
      };
      setMessages((prev) => [...prev, newMessage]);
      setInputText('');

      setIsTyping(true);
      try {
        const response = await sendChatMessage(
          {
            message: newMessage.text,
            language: language === 'en' ? 'en' : 'mm',
            conversation_id: conversationId,
          },
          session?.access_token,
        );

        setConversationId(response.conversation_id ?? conversationId);

        const aiMessage: Message = {
          id: Date.now(),
          type: 'ai',
          text: response.reply,
          textEn: response.reply,
          timestamp: new Date().toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
          }),
          hasExplanation: Boolean(response.explanation),
          explanation: response.explanation,
        };
        setMessages((prev) => [...prev, aiMessage]);
      } catch (error) {
        const failMessage: Message = {
          id: Date.now(),
          type: 'ai',
          text: `AI service error: ${error instanceof Error ? error.message : 'Unknown error'}`,
          textEn: `AI service error: ${error instanceof Error ? error.message : 'Unknown error'}`,
          timestamp: new Date().toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
          }),
        };
        setMessages((prev) => [...prev, failMessage]);
      } finally {
        setIsTyping(false);
      }
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Chat Header */}
      <div className="bg-primary text-primary-foreground px-4 py-4 sm:px-6 md:px-8 lg:px-10 shadow-lg">
        <div className="flex items-center justify-between gap-3 max-w-5xl mx-auto">
          <div className="flex items-center gap-3 flex-1">
            <button
              onClick={() => navigate('/app')}
              className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors"
              aria-label={t({ en: 'Back', mm: 'နောက်သို့' })}
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            
            {/* AI Agent Profile Picture */}
            <div className="relative">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-md">
                <span className="text-[24px]">🌱</span>
              </div>
              {/* Active Status Indicator */}
              <div className="absolute bottom-0 right-0 w-4 h-4 bg-accent border-2 border-primary rounded-full"></div>
            </div>

            <div className="flex-1">
              <h1 className="text-[16px] sm:text-[18px] leading-tight">
                {t({ en: 'AI Agri-Advisor', mm: 'AI စိုက်ပျိုးရေးအကြံပေး' })}
              </h1>
              <p className="text-[12px] sm:text-[13px] opacity-90">
                {t({ en: 'Active Now', mm: 'လက်ရှိ တက်ကြွနေသည်' })}
              </p>
            </div>
          </div>

          <LanguageSwitch />
        </div>
      </div>

      {/* Chat Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 md:px-8 lg:px-10 md:py-6 space-y-4 w-full max-w-5xl mx-auto">
        {messages.map((message, index) => (
          <motion.div
            key={message.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`flex ${message.type === 'farmer' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[88%] sm:max-w-[80%] md:max-w-[72%] ${message.type === 'farmer' ? 'order-2' : 'order-1'}`}>
              {/* Message Bubble */}
              <div
                className={`rounded-3xl px-5 py-3 ${
                  message.type === 'farmer'
                    ? 'bg-primary text-primary-foreground rounded-br-md'
                    : 'bg-secondary text-foreground rounded-bl-md border-2 border-primary/20'
                }`}
                style={
                  message.type === 'farmer'
                    ? { backgroundColor: '#2E7D32' }
                    : { backgroundColor: '#F5F5DC' }
                }
              >
                <p className="text-[15px] sm:text-[16px] leading-relaxed">
                  {language === 'en' ? message.textEn : message.text}
                </p>
              </div>

              {/* Timestamp */}
              <p className={`text-[12px] text-muted-foreground mt-1 px-2 ${
                message.type === 'farmer' ? 'text-right' : 'text-left'
              }`}>
                {message.timestamp}
              </p>

              {/* Why This Answer Button */}
              {message.hasExplanation && message.type === 'ai' && (
                <button
                  onClick={() =>
                    setExpandedExplanationId((current) =>
                      current === message.id ? null : message.id,
                    )
                  }
                  className="flex items-center gap-2 mt-2 px-4 py-2 bg-accent/20 text-accent rounded-full text-[14px] hover:bg-accent/30 transition-colors"
                >
                  <Info className="w-4 h-4" />
                  {t({ en: 'Why this answer?', mm: 'ဤအဖြေ ဘာကြောင့်?' })}
                </button>
              )}

              {/* Explanation Panel */}
              {message.hasExplanation && expandedExplanationId === message.id && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-3 p-4 bg-accent/10 rounded-2xl border border-accent/30"
                >
                  <p className="text-[14px] leading-relaxed">
                    {message.explanation}
                  </p>
                </motion.div>
              )}
            </div>
          </motion.div>
        ))}

        {isTyping && (
          <div className="flex justify-start">
            <div className="max-w-[80%]">
              <div className="rounded-3xl px-5 py-3 bg-secondary text-foreground rounded-bl-md border-2 border-primary/20" style={{ backgroundColor: '#F5F5DC' }}>
                <p className="text-[16px] leading-relaxed">{t({ en: 'AI is typing...', mm: 'AI အဖြေပြန်နေပါသည်...' })}</p>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons (after AI suggestion) */}
        {messages.length >= 2 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex flex-col gap-3 pt-2"
          >
            <button className="w-full h-12 sm:h-14 bg-primary text-primary-foreground rounded-full text-[15px] sm:text-[18px] font-medium shadow-lg flex items-center justify-center gap-3 hover:opacity-90 transition-opacity"
              style={{ backgroundColor: '#2E7D32' }}
            >
              <Camera className="w-6 h-6" />
              {t({ en: 'Take Photo', mm: 'ဓာတ်ပုံရိုက်မည်' })}
            </button>

            <button className="w-full h-12 sm:h-14 bg-white text-primary rounded-full text-[15px] sm:text-[18px] font-medium shadow-lg border-2 border-primary flex items-center justify-center gap-3 hover:bg-primary/5 transition-colors"
              style={{ borderColor: '#2E7D32', color: '#2E7D32' }}
            >
              <Mic className="w-6 h-6" />
              {t({ en: 'Ask by Voice', mm: 'အသံဖြင့်မေးမည်' })}
            </button>
          </motion.div>
        )}
      </div>

      {/* Chat Input Area */}
      <div className="bg-card border-t-2 border-primary/10 px-4 py-3 sm:px-6 md:px-8 lg:px-10 shadow-lg">
        <div className="flex items-end gap-3 max-w-5xl mx-auto">
          {/* Attachment Button */}
          <button
            className="w-12 h-12 flex items-center justify-center rounded-full bg-secondary hover:bg-secondary/80 transition-colors flex-shrink-0"
            aria-label={t({ en: 'Attach file', mm: 'ဖိုင်ပူးတွဲမည်' })}
          >
            <Paperclip className="w-5 h-5 text-muted-foreground" />
          </button>

          {/* Text Input */}
          <div className="flex-1 relative">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={t({ en: 'Ask here', mm: 'ဒီမှာ မေးမြန်းပါ' })}
              className="w-full h-12 px-5 pr-12 bg-secondary rounded-full text-[16px] outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
            
            {/* Voice Input Button (inside text field) */}
            <button
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full hover:bg-primary/10 transition-colors"
              aria-label={t({ en: 'Voice input', mm: 'အသံထည့်သွင်းမည်' })}
            >
              <Mic className="w-5 h-5 text-primary" />
            </button>
          </div>

          {/* Send Button */}
          <button
            onClick={handleSend}
            disabled={!inputText.trim()}
            className="w-12 h-12 flex items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg hover:opacity-90 transition-opacity disabled:opacity-40 flex-shrink-0"
            style={{ backgroundColor: '#2E7D32' }}
            aria-label={t({ en: 'Send', mm: 'ပို့မည်' })}
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
