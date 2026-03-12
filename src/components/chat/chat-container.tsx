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
  branchContactLocator, 
  BranchContactLocatorOutput 
} from '@/ai/flows/branch-contact-locator-flow';
import { 
  getServiceApplicationGuidance,
  ServiceApplicationGuidanceOutput 
} from '@/ai/flows/service-application-guidance';
import { useToast } from '@/hooks/use-toast';

export function ChatContainer() {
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

      // Simple heuristic routing for demo purposes
      if (lowerQuery.includes('branch') || lowerQuery.includes('location') || lowerQuery.includes('address') || lowerQuery.includes('hours')) {
        const result = await branchContactLocator({ query });
        addMessage(result.response, 'bot', { type: 'branch', branches: result.branches });
      } else if (lowerQuery.includes('apply') || lowerQuery.includes('loan') || lowerQuery.includes('card') || lowerQuery.includes('open account')) {
        const serviceType = lowerQuery.includes('loan') ? 'loan' : lowerQuery.includes('card') ? 'credit card' : 'new account';
        const result = await getServiceApplicationGuidance({ serviceType });
        addMessage(result.guidance, 'bot', { type: 'guidance', prerequisites: result.prerequisites });
      } else if (lowerQuery.includes('balance') || lowerQuery.includes('transaction') || lowerQuery.includes('history')) {
        addMessage("To check your balance or transaction history, please log in to our secure Nib Online Portal. For security reasons, I cannot access your personal financial data directly.", 'bot', { 
          type: 'portal', 
          link: 'https://nibbank.com/online-portal',
          label: 'Visit Secure Portal' 
        });
      } else {
        const response = await retrieveGeneralBankingInfo(query);
        addMessage(response, 'bot');
      }
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Communication Error",
        description: "I'm having trouble reaching the main bank systems. Please try again later."
      });
      addMessage("I apologize, I'm experiencing some technical difficulties. Please try again or contact a live agent.", 'bot');
    } finally {
      setIsTyping(false);
    }
  };

  const handleQuickAction = (action: string) => {
    handleSendMessage(action);
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto border-x bg-background/50">
      <ScrollArea className="flex-1 p-4">
        {messages.length === 0 ? (
          <WelcomeOnboarding onAction={handleQuickAction} />
        ) : (
          <div className="space-y-6 pb-20">
            {messages.map((msg) => (
              <ChatMessage key={msg.id} message={msg} />
            ))}
            {isTyping && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold shrink-0">
                  N
                </div>
                <div className="bg-muted rounded-2xl px-4 py-3 flex gap-1 items-center">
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
      <div className="p-4 bg-background border-t">
        <ChatInput onSend={handleSendMessage} disabled={isTyping} />
      </div>
    </div>
  );
}
