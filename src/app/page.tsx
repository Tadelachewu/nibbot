
"use client";

import { useState } from 'react';
import { ChatContainer } from '@/components/chat/chat-container';
import { Header } from '@/components/layout/header';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { Language } from '@/lib/i18n';
import { SidebarInset } from '@/components/ui/sidebar';

export default function Home() {
  const [language, setLanguage] = useState<Language>('en');
  const [lastAction, setLastAction] = useState<{ type: string; query: string } | null>(null);

  const handleSidebarAction = (action: { type: string; query: string }) => {
    setLastAction(action);
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <AppSidebar language={language} onAction={handleSidebarAction} />
      <SidebarInset className="flex flex-col min-w-0">
        <Header language={language} onLanguageChange={setLanguage} />
        <main className="flex-1 overflow-hidden relative bg-muted/10">
          <ChatContainer
            language={language}
            onLanguageChange={setLanguage}
            sidebarAction={lastAction}
          />
        </main>
      </SidebarInset>
    </div>
  );
}
