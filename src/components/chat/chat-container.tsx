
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
import { Building2 } from 'lucide-react';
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
  sidebarAction?: any | null;
}

export function ChatContainer({ language, onLanguageChange, sidebarAction }: ChatContainerProps) {
  const db = useFirestore();
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  
  // Dynamic Authentication/KYC State
  const [activeAuthService, setActiveAuthService] = useState<any | null>(null);
  const [kycStepIndex, setKycStepIndex] = useState<number>(0);
  const [authData, setAuthData] = useState<Record<string, string>>({});

  // Notification/Report State
  const [notificationState, setNotificationState] = useState(false);
  const [notificationStep, setNotificationStep] = useState<'idle' | 'selectService' | 'message'>('idle');
  const [notificationService, setNotificationService] = useState<any | null>(null);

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

  const servicesQuery = useMemo(() => query(collection(db!, 'services'), orderBy('category', 'asc')), [db]);
  const { data: services } = useCollection(servicesQuery);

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

  const showContext = async (type: string, query: string, payload?: any) => {
    setActiveAuthService(null);
    setNotificationState(false);
    
    if (type === 'faqs') {
      addMessage(t.faqs, 'bot', { type: 'faq', faqs: faqs || [] });
    } else if (type === 'exchangeRates') {
      const ratesData = (rateConfig?.source === 'api') ? await MOCK_API.getExchangeRates() : rates;
      addMessage(t.exchangeRate, 'bot', { type: 'table', rates: ratesData });
    } else if (type === 'aboutUs') {
      const content = aboutUs?.content?.en || (language === 'en' ? "Information not available." : "መረጃው አልተገኘም።");
      // If it's Amharic and we only have English, we could run it through AI, but for immediate sidebar clicks we display English or a prompt.
      // Better: trigger AI reasoning for multilingual about us if not explicitly provided
      if (language === 'am' && aboutUs?.content?.en) {
        setIsTyping(true);
        const result = await analyzeBankingQuery({
          query: "Tell me about Nib Bank based on the context.",
          language,
          contextData: { aboutUs: aboutUs.content.en }
        });
        addMessage(result.content, 'bot');
        setIsTyping(false);
      } else {
        addMessage(content, 'bot');
      }
    } else if (type === 'service') {
      const svc = payload;
      
      if (svc.category === 'Bank Service Info' && svc.manualContent?.en) {
        // If user is in Amharic, translate the manual content via AI
        if (language === 'am') {
          setIsTyping(true);
          const result = await analyzeBankingQuery({
            query: `Translate or summarize this banking info: ${svc.manualContent.en}`,
            language,
          });
          addMessage(result.content, 'bot');
          setIsTyping(false);
        } else {
          addMessage(svc.manualContent.en, 'bot');
        }
      } else if (svc.category === 'Self Service') {
        if (svc.kycRequirements && svc.kycRequirements.length > 0) {
          setActiveAuthService(svc);
          setKycStepIndex(0);
          setAuthData({});
          const firstStep = svc.kycRequirements[0];
          const prompt = t.kycPrompts[firstStep as keyof typeof t.kycPrompts] || `${language === 'en' ? 'Please provide your' : 'እባክዎን ያስገቡ'} ${firstStep}:`;
          addMessage(prompt, 'bot');
        } else {
          executeServiceAction(svc);
        }
      } else {
        addMessage(svc.title?.en || query, 'bot');
      }
    } else if (type === 'bankServicesInfo' || type === 'selfService') {
      const filtered = services?.filter((s: any) => s.category === (type === 'bankServicesInfo' ? 'Bank Service Info' : 'Self Service')) || [];
      let responseText = type === 'bankServicesInfo' ? "Here is some information about our bank services:" : "Please select a self-service option:";
      if (language === 'am') {
        responseText = type === 'bankServicesInfo' ? "ስለ ባንክ አገልግሎታችን መረጃ እነሆ፡" : "እባክዎን የራስ-አገዝ አገልግሎት ይምረጡ፡";
      }
      addMessage(responseText, 'bot', { type: 'services', services: filtered });
    } else if (type === 'branch') {
        const result = await branchContactLocator({ query: "find branches", language });
        addMessage(result.response, 'bot');
    }
  };

  const executeServiceAction = async (service: any) => {
    setIsTyping(true);
    if (service.apiUrl) {
      await new Promise(resolve => setTimeout(resolve, 1500));
      addMessage(language === 'en' ? `Action completed via endpoint: ${service.apiUrl}` : `በዚህ አድራሻ ተግባሩ ተከናውኗል፡ ${service.apiUrl}`, 'bot');
    } else {
      addMessage(language === 'en' ? `Service '${service.title?.en}' has been activated.` : `'${service.title?.en}' አገልግሎት ተጀምሯል።`, 'bot');
    }
    setIsTyping(false);
  };

  useEffect(() => {
    if (sidebarAction) {
      showContext(sidebarAction.type, sidebarAction.query, sidebarAction.payload);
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

      // Handle ongoing Sequential Authentication (KYC)
      if (activeAuthService) {
        const currentStep = activeAuthService.kycRequirements[kycStepIndex];
        const nextAuthData = { ...authData, [currentStep]: queryText };
        setAuthData(nextAuthData);

        if (kycStepIndex + 1 < activeAuthService.kycRequirements.length) {
          const nextStep = activeAuthService.kycRequirements[kycStepIndex + 1];
          setKycStepIndex(kycStepIndex + 1);
          const prompt = t.kycPrompts[nextStep as keyof typeof t.kycPrompts] || `${language === 'en' ? 'Please provide your' : 'እባክዎን ያስገቡ'} ${nextStep}:`;
          addMessage(prompt, 'bot');
          setIsTyping(false);
          return;
        } else {
          addMessage(language === 'en' ? "Verification successful. Processing your request..." : "ማረጋገጫው ተሳክቷል። ጥያቄዎን በማስተናገድ ላይ ነን...", 'bot');
          await executeServiceAction(activeAuthService);
          setActiveAuthService(null);
          setIsTyping(false);
          return;
        }
      }

      // Handle ongoing Notification Flow
      if (notificationState) {
        if (notificationStep === 'selectService') {
          const candidates = services || [];
          const choice = queryText.trim();
          let selected = candidates.find((s: any, idx: number) => (idx + 1).toString() === choice || (s.title?.en || '').toLowerCase().includes(choice.toLowerCase()));

          if (!selected) {
            addMessage(language === 'en' ? "Please reply with a valid service number or name." : "እባክዎን ትክክለኛ የአገልግሎት ቁጥር ወይም ስም ያስገቡ።", 'bot');
            setIsTyping(false);
            return;
          }

          setNotificationService(selected);
          setNotificationStep('message');
          addMessage(language === 'en' ? `What is your message regarding '${selected.title?.en}'?` : `ስለ '${selected.title?.en}' ምን መልዕክት ማስተላለፍ ይፈልጋሉ?`, 'bot');
          setIsTyping(false);
          return;
        }

        if (notificationStep === 'message') {
          await addDoc(collection(db!, 'notifications'), {
            message: queryText,
            type: notificationService?.title?.en || 'General Report',
            timestamp: serverTimestamp(),
            status: 'new'
          });
          addMessage(language === 'en' ? "Report sent. Thank you." : "ሪፖርቱ ተልኳል። አመሰግናለሁ።", 'bot');
          setNotificationState(false);
          setNotificationStep('idle');
          setIsTyping(false);
          return;
        }
      }

      // Default Trigger Logic
      if (lowerQuery.includes('notify') || lowerQuery.includes('report')) {
        const candidates = services || [];
        let listText = language === 'en' ? 'Select a service for your report:\n' : 'ለሪፖርትዎ አገልግሎት ይምረጡ:\n';
        candidates.forEach((s: any, idx: number) => listText += `${idx + 1}. ${s.title?.en}\n`);
        addMessage(listText, 'bot');
        setNotificationState(true);
        setNotificationStep('selectService');
      }
      else if (lowerQuery.includes('branch') || lowerQuery.includes('location')) {
        const result = await branchContactLocator({ query: queryText, language });
        addMessage(result.response, 'bot');
      }
      else if (lowerQuery.includes('guidance')) {
        const result = await getServiceApplicationGuidance({ serviceType: queryText, language });
        addMessage(result.guidance, 'bot');
      }
      else if (lowerQuery.includes('exchange rate')) {
        const ratesData = (rateConfig?.source === 'api') ? await MOCK_API.getExchangeRates() : (rates || []);
        addMessage(t.exchangeRate, 'bot', { type: 'table', rates: ratesData });
      }
      else if (lowerQuery.includes('faq')) {
        addMessage(t.faqs, 'bot', { type: 'faq', faqs: faqs || [] });
      }
      else {
        // AI Reasoning Model - Injects English context; AI handles translation to Amharic if needed
        const result = await analyzeBankingQuery({
          query: queryText,
          history: messages.map(m => ({ role: m.role === 'bot' ? 'assistant' : 'user', content: m.content })),
          language,
          contextData: { 
            faqs: faqs?.map(f => ({ q: f.question.en, a: f.answer.en })), 
            rates, 
            aboutUs: aboutUs?.content?.en 
          }
        });
        addMessage(result.content, 'bot', null, result.reasoning_details);
      }
    } catch (error) {
      addMessage("Technical error occurred.", 'bot');
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto bg-background/50 border-x relative">
      <ScrollArea className="flex-1">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[60vh] px-8 text-center space-y-6">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center text-primary shadow-inner">
              <Building2 className="w-10 h-10" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-primary">{t.welcome}</h2>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                {language === 'en' ? "Your intelligent banking partner. How can I assist you today?" : "የእርስዎ ብልህ የባንክ ረዳት። ዛሬ ምን ላግዝዎት እችላለሁ?"}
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
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold shadow-md">N</div>
                <div className="bg-card border rounded-2xl px-4 py-3 flex gap-1.5 items-center shadow-sm">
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
