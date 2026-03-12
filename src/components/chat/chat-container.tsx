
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
import { localStore } from '@/lib/localStore';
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
  const [currentKycStep, setCurrentKycStep] = useState<string | null>(null);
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

  const [selectedContext, setSelectedContext] = useState<string | null>(null);

  const showContext = async (type: string, query: string, payload?: any) => {
    const localFaqs = localStore.getFaqs();
    const localRates = localStore.getRates();
    const localAbout = localStore.getAbout();
    const localServices = localStore.getServices();

    if (type === 'faqs') {
      const items = localFaqs.length ? localFaqs : faqs || [];
      addMessage(t.faqs, 'bot', { type: 'faq', faqs: items });
    } else if (type === 'exchangeRates') {
      const ratesData = (localStore.getRateConfig()?.source === 'api') ? await MOCK_API.getExchangeRates() : (localRates.length ? localRates : rates);
      addMessage(t.exchangeRate, 'bot', { type: 'table', rates: ratesData });
    } else if (type === 'aboutUs') {
      const content = localAbout?.content?.[language] || aboutUs?.content?.[language] || (language === 'en' ? "Information not available." : "መረጃው አልተገኘም።");
      addMessage(content, 'bot');
    } else if (type === 'service') {
      // payload may contain the service object
      const svc = payload || { title: { [language]: query } };
      addMessage(svc.title?.[language] || svc.title?.en || query, 'bot', { type: 'service', service: svc });
    } else if (type === 'bankServicesInfo' || type === 'selfService') {
      const list = localServices.length ? localServices : services || [];
      addMessage(query, 'bot', { type: 'services', services: list });
    } else {
      addMessage(query, 'bot');
    }
  };

  useEffect(() => {
    if (sidebarAction) {
      setSelectedContext(sidebarAction.type);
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

  const handleSendMessage = async (queryText: string, contextType?: string | null) => {
    if (!queryText.trim()) return;

    addMessage(queryText, 'user');
    setIsTyping(true);

    try {
      const lowerQuery = queryText.toLowerCase();

      // Handle Notify Us Flow
      if (notificationState) {
        // Step: select service
        if (notificationStep === 'selectService') {
          // Try to match by number or name
          const candidates = (localStore.getServices().length ? localStore.getServices() : services) || [];
          const choice = queryText.trim();
          let selected = null as any;
          // numeric choice
          const idx = Number(choice);
          if (!Number.isNaN(idx) && idx >= 1 && idx <= candidates.length) {
            selected = candidates[idx - 1];
          } else {
            // match by title contains
            selected = candidates.find((s: any) => {
              const title = (s.title?.[language] || s.title?.en || '').toString().toLowerCase();
              return title.includes(choice.toLowerCase()) || (s.category || '').toString().toLowerCase().includes(choice.toLowerCase());
            });
          }

          if (!selected) {
            addMessage(language === 'en' ? "I didn't understand that selection. Reply with the service number or name:" : "እባክዎን የአገልግሎቱን ቁጥር ወይም ስም ያስገቡ።", 'bot');
            setIsTyping(false);
            return;
          }

          setNotificationService(selected);
          setNotificationStep('message');
          addMessage(language === 'en' ? `Please type the message you want to send regarding '${selected.title?.[language] || selected.title?.en}'.` : `እባክዎን ስለ '${selected.title?.[language] || selected.title?.en}' የሚል መልዕክትዎን ይጻፉ።`, 'bot');
          setIsTyping(false);
          return;
        }

        // Step: user types the message
        if (notificationStep === 'message') {
          try {
            const notifPayload: any = {
              message: queryText,
              type: notificationService ? (notificationService.title?.[language] || notificationService.title?.en) : 'User Report',
              serviceId: notificationService?.id || null,
              timestamp: serverTimestamp(),
              status: 'new'
            };

            await addDoc(collection(db!, 'notifications'), notifPayload);
            // Save locally for simulation immediate display
            localStore.addNotification({ message: queryText, type: notifPayload.type, serviceId: notifPayload.serviceId, status: 'new', timestamp: new Date().toISOString() });

            addMessage(language === 'en' ? "Thank you! Your message has been sent to our team." : "አመሰግናለሁ! መልእክትዎ ለቡድናችን ተልኳል።", 'bot');
          } catch (e) {
            addMessage(language === 'en' ? "Sorry, there was an error sending your message." : "ይቅርታ፣ መልእክትዎን ማስተላለፊያ ላይ ነው።", 'bot');
          }

          // reset notification flow
          setNotificationState(false);
          setNotificationStep('idle');
          setNotificationService(null);
          setIsTyping(false);
          return;
        }
      }

      if (lowerQuery.includes('notify') || lowerQuery.includes('report')) {
        // Start notification flow: ask user to select service first
        const candidates = (localStore.getServices().length ? localStore.getServices() : services) || [];
        if (candidates.length === 0) {
          addMessage(language === 'en' ? "There are no notification services configured at the moment. Please try later." : "ለእንግዲኛ የማሳወቂያ አገልግሎቶች አቅርቦት የለም።", 'bot');
        } else {
          let listText = language === 'en' ? 'Please select a service to report to by number or name:\n' : 'እባክዎን አገልግሎትን በቁጥር ወይም በስም ይምረጡ:\n';
          candidates.forEach((s: any, idx: number) => {
            const title = s.title?.[language] || s.title?.en || s.category || 'Service';
            listText += `${idx + 1}. ${title}\n`;
          });
          addMessage(listText, 'bot');
          setNotificationState(true);
          setNotificationStep('selectService');
        }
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

        // Build contextData depending on selected contextType
        const contextData: any = {};
        const localFaqs = localStore.getFaqs();
        const localRates = localStore.getRates();
        const localAbout = localStore.getAbout();
        const localServices = localStore.getServices();

        if (contextType === 'faqs') {
          contextData.faqs = localFaqs.length ? localFaqs : faqs;
        } else if (contextType === 'exchangeRates') {
          contextData.rates = (localStore.getRateConfig()?.source === 'api') ? await MOCK_API.getExchangeRates() : (localRates.length ? localRates : rates);
        } else if (contextType === 'aboutUs') {
          contextData.aboutUs = localAbout?.content?.[language] || aboutUs?.content?.[language];
        } else if (contextType === 'service') {
          // For service items, include only that query as a service context
          contextData.service = { title: queryText };
        } else if (contextType === 'bankServicesInfo' || contextType === 'selfService') {
          // Supply the list of services for service-related pages
          contextData.services = localServices.length ? localServices : services;
        } else {
          // Default: include all available contexts
          contextData.faqs = localFaqs.length ? localFaqs : faqs;
          contextData.rates = (localStore.getRateConfig()?.source === 'api') ? await MOCK_API.getExchangeRates() : (localRates.length ? localRates : rates);
          contextData.aboutUs = localAbout?.content?.[language] || aboutUs?.content?.[language];
        }

        const result = await analyzeBankingQuery({
          query: queryText,
          history,
          language,
          contextData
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
