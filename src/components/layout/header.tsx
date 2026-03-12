
"use client";

import { Moon, Sun, Languages, Sidebar as SidebarIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Language, UI_STRINGS } from '@/lib/i18n';
import { useTheme } from 'next-themes';
import { useSidebar } from '@/components/ui/sidebar';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';

interface HeaderProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
}

export function Header({ language, onLanguageChange }: HeaderProps) {
  const t = UI_STRINGS[language];
  const { theme, setTheme } = useTheme();
  const { toggleSidebar } = useSidebar();

  return (
    <header className="h-16 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-40 px-6 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={toggleSidebar} className="md:hidden">
          <SidebarIcon className="w-5 h-5" />
        </Button>
        <h1 className="font-bold text-lg text-foreground md:text-xl">{t.chatbot}</h1>
      </div>

      <div className="flex items-center gap-2">
        {/* Language Selector */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2 h-9 border-accent/20 hover:border-accent/50 hover:bg-accent/5">
              <Languages className="w-4 h-4 text-accent" />
              <span className="hidden sm:inline font-semibold">{language === 'en' ? 'English' : 'አማርኛ'}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onLanguageChange('en')}>
              English
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onLanguageChange('am')}>
              አማርኛ
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Theme Toggle */}
        <Button
          variant="outline"
          size="icon"
          className="h-9 w-9 border-accent/20 hover:border-accent/50 hover:bg-accent/5"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0 text-accent" />
          <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100 text-accent" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </div>
    </header>
  );
}
