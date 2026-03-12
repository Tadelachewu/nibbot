import { ChatContainer } from '@/components/chat/chat-container';
import { Header } from '@/components/layout/header';

export default function Home() {
  return (
    <div className="flex flex-col h-screen bg-background">
      <Header />
      <main className="flex-1 overflow-hidden relative">
        <ChatContainer />
      </main>
    </div>
  );
}
