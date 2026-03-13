"use client";

import { useState, useRef, useEffect } from 'react';
import { ChatMessage, MessageType } from '@/components/chat/message-bubble';
import { ChatInput } from '@/components/chat/chat-input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { analyzeBankingQuery } from '@/ai/flows/nib-ai-analysis-flow';
import { Language, UI_STRINGS } from '@/lib/i18n';
import { Building2 } from 'lucide-react';
import { localStore } from '@/lib/localStore';
import { Button } from '@/components/ui/button';

interface ChatContainerProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  sidebarAction?: any | null;
}

export function ChatContainer({ language, sidebarAction }: ChatContainerProps) {
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  
  const [faqs, setFaqs] = useState<any[]>([]);
  const [aboutUs, setAboutUs] = useState<any>(null);
  const [rates, setRates] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [notifyConfig, setNotifyConfig] = useState<any>(null);

  const loadLocalData = () => {
    setFaqs(localStore.getFaqs());
    setAboutUs(localStore.getAboutUs());
    setRates(localStore.getRates());
    setServices(localStore.getServices());
    setNotifyConfig(localStore.getNotifyConfig());
  };

  useEffect(() => {
    loadLocalData();
    window.addEventListener('storage', loadLocalData);
    return () => window.removeEventListener('storage', loadLocalData);
  }, []);

  const [activeAuthService, setActiveAuthService] = useState<any | null>(null);
  const [kycStepIndex, setKycStepIndex] = useState<number>(0);
  const [reportingMode, setReportingMode] = useState(false);
  
  const [askQuestionState, setAskQuestionState] = useState<'IDLE' | 'AWAITING_EMAIL' | 'AWAITING_QUESTION'>('IDLE');
  const [userEmail, setUserEmail] = useState('');
  const [selectedReportType, setSelectedReportType] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const t = UI_STRINGS[language];

  const scrollToBottom = () => scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  useEffect(scrollToBottom, [messages, isTyping]);

  const addMessage = (content: string, role: 'user' | 'bot', data?: any, reasoning_details?: any) => {
    setMessages((prev) => [...prev, { 
      id: Math.random().toString(36).substr(2, 9), 
      content, 
      role, 
      timestamp: new Date(), 
      data, 
      reasoning_details 
    }]);
  };

  const getStepPrompt = (service: any, stepName: string) => {
    if (service.kycPrompts && service.kycPrompts[stepName]) {
      return service.kycPrompts[stepName];
    }
    return t.kycPrompts[stepName as keyof typeof t.kycPrompts] || `Please provide your ${stepName}:`;
  };

  const showContext = async (type: string, query: string, payload?: any) => {
    setActiveAuthService(null);
    setKycStepIndex(0);
    setReportingMode(false);
    setAskQuestionState('IDLE');
    setSelectedReportType(null);

    if (type === 'faqs') {
      const targetServiceId = payload?.serviceId || 'general';
      const targetedFaqs = localStore.getFaqs(targetServiceId);
      const title = payload?.title ? `${payload.title} FAQs` : t.faqs;
      addMessage(title, 'bot', { 
        type: 'faq', 
        faqs: targetedFaqs,
        showAskCta: true,
        onAskClick: () => {
          setAskQuestionState('AWAITING_EMAIL');
          addMessage(t.emailPrompt, 'bot');
        }
      });
    } else if (type === 'exchangeRates') {
      const rateConfig = localStore.getRateConfig();
      let currentRates = [];

      if (rateConfig.source === 'api') {
        setIsTyping(true);
        try {
          // Simulation of API fetch based on current configuration
          await new Promise(resolve => setTimeout(resolve, 1200));
          
          const mk = rateConfig.mapping || { currencyKey: 'code', buyKey: 'buying', sellKey: 'selling' };
          
          // Using a Convincing Mock API response shape based on the configured mapping
          const mockData = [
            { [mk.currencyKey]: "USD", [mk.buyKey]: "115.4200", [mk.sellKey]: "117.7284" },
            { [mk.currencyKey]: "EUR", [mk.buyKey]: "121.3400", [mk.sellKey]: "123.7668" },
            { [mk.currencyKey]: "GBP", [mk.buyKey]: "145.2100", [mk.sellKey]: "148.1142" },
            { [mk.currencyKey]: "AED", [mk.buyKey]: "31.4200", [mk.sellKey]: "32.0484" },
            { [mk.currencyKey]: "SAR", [mk.buyKey]: "30.7600", [mk.sellKey]: "31.3752" }
          ];

          currentRates = mockData.map(item => ({
            currency: item[mk.currencyKey],
            buy: item[mk.buyKey],
            sell: item[mk.sellKey]
          }));
        } catch (e) {
          currentRates = localStore.getRates();
        } finally {
          setIsTyping(false);
        }
      } else {
        currentRates = localStore.getRates();
      }
      
      addMessage(t.exchangeRate, 'bot', { type: 'table', rates: currentRates });
    } else if (type === 'aboutUs') {
      const currentAbout = localStore.getAboutUs();
      const rawContent = currentAbout?.content?.en || "Nib International Bank is a leading bank in Ethiopia.";
      
      setIsTyping(true);
      try {
        const result = await analyzeBankingQuery({ 
          query: "Tell me about Nib International Bank based on the current context.", 
          language, 
          contextData: { aboutUs: rawContent } 
        });
        
        if (result.content.includes("I apologize") || result.content.includes("ይቅርታ")) {
          addMessage(rawContent, 'bot');
        } else {
          addMessage(result.content, 'bot', null, result.reasoning_details);
        }
      } catch (e) {
        addMessage(rawContent, 'bot');
      } finally {
        setIsTyping(false);
      }
    } else if (type === 'notify') {
      setReportingMode(true);
      const config = localStore.getNotifyConfig();
      addMessage(config.awarenessContent.en, 'bot');
      
      if (config.reportTypes?.length > 0) {
        addMessage(language === 'en' ? "Please select a report category:" : "እባክዎ የሪፖርት አይነት ይምረጡ፡", 'bot', {
          type: 'options',
          options: config.reportTypes,
          onSelect: (val: string) => {
            setSelectedReportType(val);
            addMessage(val, 'user');
            addMessage(language === 'en' 
              ? `You selected ${val}. Please describe the details below.` 
              : `${val} መርጠዋል። እባክዎ ዝርዝሩን ከታች ይግለጹ።`, 'bot');
          }
        });
      }
    } else if (type === 'service') {
      const svc = payload;
      if (svc.category === 'Bank Service Info') {
        setIsTyping(true);
        addMessage(`### ${svc.title.en}`, 'bot');
        addMessage(svc.manualContent?.en || "No details available for this service.", 'bot');
        const serviceFaqs = localStore.getFaqs(svc.id);
        if (serviceFaqs.length > 0) {
          addMessage(language === 'en' ? "Related FAQs:" : "ተዛማጅ ጥያቄዎች፡", 'bot', { 
            type: 'faq', 
            faqs: serviceFaqs,
            showAskCta: true,
            onAskClick: () => {
              setAskQuestionState('AWAITING_EMAIL');
              addMessage(t.emailPrompt, 'bot');
            }
          });
        }
        setIsTyping(false);
      } else if (svc.category === 'Self Service') {
        if (svc.kycRequirements?.length > 0) {
          setActiveAuthService(svc);
          setKycStepIndex(0);
          const firstStep = svc.kycRequirements[0];
          addMessage(getStepPrompt(svc, firstStep), 'bot');
        } else {
          addMessage(`Processing request for ${svc.title.en}...`, 'bot');
        }
      }
    }
  };

  useEffect(() => { 
    if (sidebarAction) showContext(sidebarAction.type, sidebarAction.query, sidebarAction.payload); 
  }, [sidebarAction]);

  const handleSendMessage = async (queryText: string) => {
    if (!queryText.trim()) return;
    addMessage(queryText, 'user');
    setIsTyping(true);

    try {
      if (reportingMode) {
        localStore.addNotification({
          message: queryText,
          type: selectedReportType || 'User Feedback',
          userId: 'Anonymous'
        });
        addMessage(language === 'en' 
          ? "Thank you. Your report has been submitted to the bank." 
          : "እናመሰግናለን። ሪፖርትዎ ለባንኩ ደርሷል።", 'bot');
        setReportingMode(false);
        setIsTyping(false);
        return;
      }

      if (askQuestionState === 'AWAITING_EMAIL') {
        setUserEmail(queryText);
        setAskQuestionState('AWAITING_QUESTION');
        addMessage(t.questionPrompt, 'bot');
        setIsTyping(false);
        return;
      }

      if (askQuestionState === 'AWAITING_QUESTION') {
        localStore.addNotification({
          message: queryText,
          type: 'User FAQ',
          email: userEmail,
          userId: 'Anonymous'
        });
        addMessage(language === 'en' 
          ? "Your question has been sent to our team. Thank you!" 
          : "ጥያቄዎ ለቡድናችን ተልኳል። እናመሰግናለን!", 'bot');
        setAskQuestionState('IDLE');
        setUserEmail('');
        setIsTyping(false);
        return;
      }

      if (activeAuthService) {
        const steps = activeAuthService.kycRequirements;
        if (kycStepIndex + 1 < steps.length) {
          const nextStepIndex = kycStepIndex + 1;
          setKycStepIndex(nextStepIndex);
          const nextStep = steps[nextStepIndex];
          addMessage(getStepPrompt(activeAuthService, nextStep), 'bot');
        } else {
          addMessage(language === 'en' 
            ? "Identity verified. Processing request..." 
            : "ማንነትዎ ተረጋግጧል። ጥያቄዎ እየተከናወነ ነው።", 'bot');
          setActiveAuthService(null);
        }
        setIsTyping(false);
        return;
      }

      const result = await analyzeBankingQuery({
        query: queryText,
        history: messages.map(m => ({ role: m.role === 'bot' ? 'assistant' : 'user', content: m.content })),
        language,
        contextData: { 
          faqs: localStore.getFaqs().map(f => ({ q: f.question.en, a: f.answer.en })), 
          rates: localStore.getRates(), 
          aboutUs: localStore.getAboutUs()?.content?.en 
        }
      });
      addMessage(result.content, 'bot', null, result.reasoning_details);
    } catch (e) {
      addMessage("Technical issue encountered. Please try again later.", 'bot');
    } finally {
      scrollToBottom();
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
              <p className="text-sm text-muted-foreground">{language === 'en' ? "I am your 24/7 banking assistant." : "እኔ የ24/7 የባንክ ረዳትዎ ነኝ።"}</p>
            </div>
          </div>
        ) : (
          <div className="space-y-6 p-6 pb-24">
            {messages.map((msg) => (
              <div key={msg.id} className="space-y-4">
                <ChatMessage message={msg} language={language} />
                {msg.role === 'bot' && msg.data?.type === 'options' && (
                  <div className="flex flex-wrap gap-2 ml-11 max-w-[80%]">
                    {msg.data.options.map((opt: string) => (
                      <Button key={opt} variant="outline" size="sm" className="rounded-full text-[10px]" onClick={() => msg.data.onSelect(opt)}>
                        {opt}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {isTyping && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold">N</div>
                <div className="bg-card border rounded-2xl px-4 py-3 flex gap-1.5 items-center">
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