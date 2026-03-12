"use client";

import { ArrowLeft, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Language, UI_STRINGS } from '@/lib/i18n';

interface HeaderProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
}

export function Header({ language, onLanguageChange }: HeaderProps) {
  const t = UI_STRINGS[language];

  return (
    <div className="flex flex-col w-full shadow-md sticky top-0 z-50">
      {/* Top Bar */}
      <header className="bg-white px-4 py-3 flex items-center gap-4">
        <Button variant="ghost" size="icon" className="h-8 w-8 text-primary">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="font-bold text-xl text-primary/90">{t.chatbot}</h1>
      </header>

      {/* Secondary Welcome Bar */}
      <div className="bg-primary px-4 py-2 flex items-center justify-between text-white text-sm font-medium">
        <div className="flex items-center gap-2">
          <div className="flex gap-0.5">
            <span className="w-1 h-1 bg-white rounded-full opacity-60"></span>
            <span className="w-1 h-1 bg-white rounded-full opacity-60"></span>
            <span className="w-1 h-1 bg-white rounded-full opacity-60"></span>
          </div>
          <span>{t.welcome}</span>
        </div>
        <ChevronDown className="w-4 h-4 opacity-80" />
      </div>

      {/* Agent Bar */}
      <div className="bg-primary/90 px-4 py-2 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-white/20 border-2 border-white/40 flex items-center justify-center text-white font-bold text-lg overflow-hidden">
          <img 
            src="https://picsum.photos/seed/nib/100/100" 
            alt="Agent" 
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex flex-col">
          <span className="text-white font-bold text-sm leading-none">{t.agentName}</span>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 bg-green-500 rounded-full border border-white/50"></span>
            <span className="text-white/80 text-[10px] uppercase font-bold tracking-wider">{t.statusOnline}</span>
          </div>
        </div>
      </div>
    </div>
  );
}