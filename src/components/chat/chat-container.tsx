
"use client";

import { useState, useRef, useEffect, useMemo } from 'react';
import { ChatMessage, MessageType } from '@/components/chat/message-bubble';
import { ChatInput } from '@/components/chat/chat-input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { analyzeBankingQuery } from '@/ai/flows/nib-ai-analysis-flow';
import { branchContactLocator } from '@/ai/flows/branch-contact-locator-flow';
import { getServiceApplicationGuidance } from '@/ai/flows/service-application-guidance';
import { useToast } from '@/hooks/use-toast';
import { Language, UI_STRINGS } from '@/lib/i18n';
import { Building2, ShieldCheck } from 'lucide-react';
import { 
  useCollection, 
  useDoc, 
  useFirestore 
} from '@/firebase';
import { 
  collection, 
  doc, 
  addDoc, 
  query, 
  orderBy, 
  serverTimestamp 
} from 'firebase/firestore';
import { MOCK_API } from '@/lib/mock-api';

interface ChatContainerProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  sidebarAction?: string | null;
}

export function ChatContainer({ language, onLanguageChange, sidebarAction }: ChatContainerProps) {
  const db = useFirestore();
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [currentKycStep, setCurrentKycStep] = useState<string | null>(null);
  const [notificationState, setNotificationState] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const t = UI_STRINGS[language];

  // Firestore Data
  const faqsQuery = useMemo(() => query(collection(db!, 'faqs'), orderBy('order', 'asc')), [db]);
  const { data: faqs } = useCollection(faqsQuery);
  
  const aboutUsRef = useMemo(() => doc(db!, 'config', 'aboutUs'), [db]);
  const { data: aboutUs } = useDoc(aboutUsRef);
  
  const ratesRef = useMemo(() => collection(db!, 'exchangeRates'), [db]);
  const { data: rates } = useCollection(ratesRef);

  const rateConfigRef = useMemo(() => doc(db!, 'config', 'exchangeRate'), [db]);
  const { data: rateConfig } = useDoc(rateConfigRef);

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  useEffect(() => {
    if (sidebarAction) {
      handleSendMessage(sidebarAction);
    }
  }, [sidebarAction]);

  const addMessage = (content: string, role: 'user' | 'bot', data?: any, reasoning_details?: any) => {
    setMessages((prev) => [
      ...prev,
      {
        id: Math.random().toString(36).substring(7),
        content,
        role,
        timestamp: new Date(),
        data,
        reasoning_details
      }
    ]);
  };

  const handleSendMessage = async (queryText: string) => {
    if (!queryText.trim()) return;

    addMessage(queryText, 'user');
    setIsTyping(true);

    try {
      const lowerQuery = queryText.toLowerCase();
      
      // Handle Notify Us Flow
      if (notificationState) {
        await addDoc(collection(db!, 'notifications'), {
          message: queryText,
          type: 'User Report',
          timestamp: serverTimestamp(),
          status: 'new'
        });
        addMessage(language === 'en' ? "Thank you! Your message has been sent to our team." : "አመሰግናለሁ! መልእክትዎ ለቡድናችን ተልኳል።", 'bot');
        setNotificationState(false);
        setIsTyping(false);
        return;
      }

      if (lowerQuery.includes('notify') || lowerQuery.includes('report')) {
        addMessage(language === 'en' ? "Please type the message or issue you want to report to the bank:" : "እባክዎን ለባንኩ ማሳወቅ የሚፈልጉትን መልዕክት ወይም ቅሬታ ይጻፉ፡", 'bot');
        setNotificationState(true);
      }
      else if (lowerQuery.includes('branch') || lowerQuery.includes('location')) {
        const result = await branchContactLocator({ query: queryText, language });
        addMessage(result.response, 'bot');
      }
      else if (lowerQuery.includes('guidance') || lowerQuery.includes('guideline')) {
        const result = await getServiceApplicationGuidance({ serviceType: queryText, language });
        addMessage(result.guidance, 'bot');
      }
      else if (lowerQuery.includes('exchange rate') || lowerQuery.includes('currency')) {
        let displayRates = [];
        
        // Check if config says API or Manual
        if (rateConfig?.source === 'api') {
          // If API source is selected, fetch from the mock API (simulating real fetch)
          displayRates = await MOCK_API.getExchangeRates();
          addMessage(t.exchangeRate + " (Real-time API)", 'bot', { type: 'table', rates: displayRates });
        } else {
          // Manual source (default)
          if (rates && rates.length > 0) {
            addMessage(t.exchangeRate + " (Bank Standard)", 'bot', { type: 'table', rates });
          } else {
            addMessage(language === 'en' ? "Exchange rates are currently unavailable." : "የምንዛሬ ተመኖች በአሁኑ ጊዜ አልተገኙም።", 'bot');
          }
        }
      } 
      else if (lowerQuery.includes('faq') || lowerQuery.includes('questions')) {
        if (faqs && faqs.length > 0) {
          addMessage(t.faqs, 'bot', { type: 'faq', faqs });
        } else {
          addMessage(language === 'en' ? "FAQs are being updated." : "ተደጋጋሚ ጥያቄዎች በመዘመን ላይ ናቸው።", 'bot');
        }
      } 
      else if (lowerQuery.includes('about nib') || lowerQuery.includes('about us')) {
        const content = aboutUs?.content?.[language] || (language === 'en' ? "Information not available." : "መረጃው አልተገኘም።");
        addMessage(content, 'bot');
      }
      // Handle KYC Flows
      else if (lowerQuery.includes('account') || lowerQuery.includes('balance') || lowerQuery.includes('transaction')) {
        if (!currentKycStep) {
          addMessage(language === 'en' ? "To access your account information, I need to verify your identity. Please enter your Account Number:" : "የሂሳብዎን መረጃ ለማግኘት እባክዎን የሂሳብ ቁጥርዎን ያስገቡ፡", 'bot');
          setCurrentKycStep('account');
        } else if (currentKycStep === 'account') {
          addMessage(language === 'en' ? "Thank you. Now, please enter your secret PIN:" : "አመሰግናለሁ። አሁን እባክዎን ሚስጥራዊ የፒን ቁጥርዎን ያስገቡ፡", 'bot');
          setCurrentKycStep('pin');
        } else if (currentKycStep === 'pin') {
          addMessage(language === 'en' ? "Identity verified! Here is your latest transaction summary:" : "ማንነትዎ ተረጋግጧል! የቅርብ ጊዜ የሂሳብ እንቅስቃሴዎ እነሆ፡", 'bot', {
            type: 'portal',
            label: language === 'en' ? "View Statement" : "ዝርዝር መግለጫ ይመልከቱ",
            link: "#"
          });
          setCurrentKycStep(null);
        }
      } 
      else {
        const history = messages.map(m => ({
          role: m.role === 'bot' ? 'assistant' : 'user' as any,
          content: m.content,
          reasoning_details: m.reasoning_details
        }));

        const result = await analyzeBankingQuery({ 
          query: queryText, 
          history, 
          language,
          contextData: {
            faqs,
            rates: rateConfig?.source === 'api' ? await MOCK_API.getExchangeRates() : rates,
            aboutUs: aboutUs?.content?.[language]
          }
        });
        
        addMessage(result.content, 'bot', null, result.reasoning_details);
      }
    } catch (error) {
      addMessage("I apologize, I'm experiencing some technical difficulties.", 'bot');
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto bg-background/50 border-x shadow-inner relative">
      <ScrollArea className="flex-1">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[60vh] px-8 text-center space-y-6">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center text-primary animate-pulse">
              <Building2 className="w-10 h-10" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-primary">{t.welcome}</h2>
              <p className="text-muted-foreground max-w-sm mx-auto">
                Select a service from the sidebar or type a question to get started with {t.chatbot}.
              </p>
            </div>
            <div className="flex gap-4 p-4 bg-accent/5 rounded-xl border border-accent/10 items-center max-w-md">
              <ShieldCheck className="w-8 h-8 text-accent shrink-0" />
              <p className="text-xs text-left text-muted-foreground">
                Your data is secure. For sensitive services, I will guide you through a dynamic verification process.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-6 p-6 pb-24">
            {messages.map((msg) => (
              <ChatMessage key={msg.id} message={msg} language={language} />
            ))}
            {isTyping && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold shrink-0">
                  N
                </div>
                <div className="bg-card border rounded-2xl px-4 py-3 flex gap-1 items-center shadow-sm">
                  <span className="typing-dot"></span>
                  <span className="typing-dot"></span>
                  <span className="typing-dot"></span>
                </div>
              </div>
            )}
            <div ref={scrollRef} />
          </div>
        )}
      </ScrollArea>
      <div className="p-6 bg-background/80 backdrop-blur-sm sticky bottom-0 border-t">
        <ChatInput onSend={handleSendMessage} disabled={isTyping} language={language} />
      </div>
    </div>
  );
}
