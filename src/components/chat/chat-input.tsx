"use client";

import { useState, KeyboardEvent } from 'react';
import { SendHorizontal, Smile } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex gap-3 items-center bg-gray-50/50 p-2 rounded-full border shadow-sm">
      <Button variant="ghost" size="icon" className="h-10 w-10 text-gray-400 shrink-0">
        <Smile className="w-6 h-6" />
      </Button>
      
      <Input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={t.placeholder}
        className="flex-1 border-none bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 text-sm h-10"
        disabled={disabled}
      />
      
      <Button 
        onClick={handleSend} 
        disabled={!input.trim() || disabled}
        variant="ghost"
        size="icon"
        className="h-10 w-10 shrink-0 text-primary hover:text-primary/80"
      >
        <SendHorizontal className="w-6 h-6" />
      </Button>
    </div>
  );
}