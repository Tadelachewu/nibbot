"use client";

import { useState } from 'react';
import { ChatContainer } from '@/components/chat/chat-container';
import { Header } from '@/components/layout/header';
import { Language } from '@/lib/i18n';

export default function Home() {
  const [language, setLanguage] = useState<Language>('en');

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <Header language={language} onLanguageChange={setLanguage} />
      <main className="flex-1 overflow-hidden relative">
        <ChatContainer language={language} onLanguageChange={setLanguage} />
      </main>
    </div>
  );
}