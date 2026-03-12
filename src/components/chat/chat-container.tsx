
"use client";

import { useState, useRef, useEffect } from 'react';
import { ChatMessage, MessageType } from '@/components/chat/message-bubble';
import { ChatInput } from '@/components/chat/chat-input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { WelcomeOnboarding } from '@/components/chat/welcome-onboarding';
import { 
  retrieveGeneralBankingInfo 
} from '@/ai/flows/general-banking-info-retrieval';
import { 
  branchContactLocator 
} from '@/ai/flows/branch-contact-locator-flow';
import { 
  getServiceApplicationGuidance 
} from '@/ai/flows/service-application-guidance';
import { useToast } from '@/hooks/use-toast';
import { Language } from '@/lib/i18n';

interface ChatContainerProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  sidebarAction?: string | null;
}

export function ChatContainer({ language, onLanguageChange, sidebarAction }: ChatContainerProps) {
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Handle actions triggered from the sidebar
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
      const lowerQuery = query.toLowerCase();

      if (lowerQuery.includes('branch') || lowerQuery.includes('location') || lowerQuery.includes('address') || lowerQuery.includes('hours')) {
        const result = await branchContactLocator({ query, language });
        addMessage(result.response, 'bot', { type: 'branch', branches: result.branches });
      } else if (lowerQuery.includes('apply') || lowerQuery.includes('loan') || lowerQuery.includes('card') || lowerQuery.includes('account')) {
        const serviceType = lowerQuery.includes('loan') ? 'loan' : lowerQuery.includes('card') ? 'credit card' : 'new account';
        const result = await getServiceApplicationGuidance({ serviceType, language });
        addMessage(result.guidance, 'bot', { type: 'guidance', prerequisites: result.prerequisites });
      } else {
        const response = await retrieveGeneralBankingInfo({ query, language });
        addMessage(response, 'bot');
      }
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Communication Error",
        description: "I'm having trouble reaching the main bank systems."
      });
      addMessage("I apologize, I'm experiencing some technical difficulties. Please try again later.", 'bot');
    } finally {
      setIsTyping(false);
    }
  };

  const handleQuickAction = (action: string) => {
    handleSendMessage(action);
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto bg-background/50 border-x shadow-inner">
      <ScrollArea className="flex-1">
        {messages.length === 0 ? (
          <WelcomeOnboarding onAction={handleQuickAction} language={language} />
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
