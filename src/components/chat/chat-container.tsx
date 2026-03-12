
"use client";

import { useState, useRef, useEffect, useMemo } from 'react';
import { ChatMessage, MessageType } from '@/components/chat/message-bubble';
import { ChatInput } from '@/components/chat/chat-input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  retrieveGeneralBankingInfo 
} from '@/ai/flows/general-banking-info-retrieval';
import { useToast } from '@/hooks/use-toast';
import { Language, UI_STRINGS } from '@/lib/i18n';
import { Building2, ShieldCheck, UserCircle } from 'lucide-react';

interface ChatContainerProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  sidebarAction?: string | null;
}

export function ChatContainer({ language, onLanguageChange, sidebarAction }: ChatContainerProps) {
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [currentKycStep, setCurrentKycStep] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const t = UI_STRINGS[language];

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

  const addMessage = (content: string, role: 'user' | 'bot', data?: any) => {
    setMessages((prev) => [
      ...prev,
      {
        id: Math.random().toString(36).substring(7),
        content,
        role,
        timestamp: new Date(),
        data
      }
    ]);
  };

  const handleSendMessage = async (query: string) => {
    if (!query.trim()) return;

    addMessage(query, 'user');
    setIsTyping(true);

    try {
      // Logic for Dynamic KYC and Service handling
      // For now, we simulate the flow based on your requirements
      const lowerQuery = query.toLowerCase();
      
      if (lowerQuery.includes('account') || lowerQuery.includes('balance') || lowerQuery.includes('transaction')) {
        if (!currentKycStep) {
          addMessage("To access your account information, I need to verify your identity. Please enter your Account Number:", 'bot');
          setCurrentKycStep('account');
        } else if (currentKycStep === 'account') {
          addMessage("Thank you. Now, please enter your secret PIN:", 'bot');
          setCurrentKycStep('pin');
        } else if (currentKycStep === 'pin') {
          addMessage("Identity verified! Here is your latest transaction summary:", 'bot', {
            type: 'portal',
            label: "View Statement",
            link: "#"
          });
          setCurrentKycStep(null);
        }
      } else {
        const response = await retrieveGeneralBankingInfo({ query, language });
        addMessage(response, 'bot');
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Communication Error",
        description: "I'm having trouble reaching the main bank systems."
      });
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
                Select a service from the sidebar or type a question to get started with NibGenie.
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
