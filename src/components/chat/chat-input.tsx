"use client";

import { useState, KeyboardEvent } from 'react';
import { SendHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Language, UI_STRINGS } from '@/lib/i18n';

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
  language: Language;
}

export function ChatInput({ onSend, disabled, language }: ChatInputProps) {
  const [input, setInput] = useState('');
  const t = UI_STRINGS[language];

  const handleSend = () => {
    if (input.trim() && !disabled) {
      onSend(input);
      setInput('');
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex gap-2 items-end">
      <Textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={t.placeholder}
        className="min-h-[48px] max-h-32 bg-secondary/30 resize-none border-none focus-visible:ring-1 focus-visible:ring-primary/20"
        rows={1}
        disabled={disabled}
      />
      <Button 
        onClick={handleSend} 
        disabled={!input.trim() || disabled}
        size="icon"
        className="h-11 w-11 shrink-0 rounded-xl"
      >
        <SendHorizontal className="w-5 h-5" />
      </Button>
    </div>
  );
}
