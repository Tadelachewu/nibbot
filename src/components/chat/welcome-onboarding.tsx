"use client";

import { 
  Building2, 
  UserCog, 
  RefreshCcw, 
  Bell, 
  HelpCircle, 
  Info, 
  Languages 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Language, UI_STRINGS } from '@/lib/i18n';
import { cn } from '@/lib/utils';

interface WelcomeOnboardingProps {
  onAction: (action: string) => void;
  language: Language;
}

export function WelcomeOnboarding({ onAction, language }: WelcomeOnboardingProps) {
  const t = UI_STRINGS[language];
  
  const menuItems = [
    {
      icon: <Building2 className="w-5 h-5" />,
      label: t.bankServices,
      query: "Bank Services Info"
    },
    {
      icon: <UserCog className="w-5 h-5" />,
      label: t.selfService,
      query: "Self Service options"
    },
    {
      icon: <RefreshCcw className="w-5 h-5" />,
      label: t.exchangeRate,
      query: "Latest Exchange Rates"
    },
    {
      icon: <Bell className="w-5 h-5" />,
      label: t.notifyUs,
      query: "Notify Bank"
    },
    {
      icon: <HelpCircle className="w-5 h-5" />,
      label: t.faqs,
      query: "Frequently Asked Questions"
    },
    {
      icon: <Info className="w-5 h-5" />,
      label: t.aboutUs,
      query: "About Nib Bank"
    },
    {
      icon: <Languages className="w-5 h-5" />,
      label: t.changeLanguage,
      query: "Change Language",
      isSpecial: true
    }
  ];

  return (
    <div className="flex flex-col py-8 px-8 max-w-md mx-auto space-y-0">
      {menuItems.map((item, idx) => (
        <div key={idx} className="flex flex-col items-start group">
          <div className="flex items-center gap-6 w-full">
            {/* Icon Wrapper */}
            <div className="relative z-10">
              <div className={cn(
                "w-10 h-10 rounded-full border-2 border-primary/20 bg-white flex items-center justify-center text-primary group-hover:border-primary group-hover:bg-primary/5 transition-all",
                item.isSpecial && "border-accent/40 text-accent"
              )}>
                {item.icon}
              </div>
            </div>

            {/* Label */}
            <Button
              variant="ghost"
              className="flex-1 justify-start h-auto py-3 px-0 text-gray-700 hover:text-primary hover:bg-transparent font-semibold text-sm transition-colors"
              onClick={() => onAction(item.query)}
            >
              {item.label}
            </Button>
          </div>

          {/* Dotted Line Connector */}
          {idx < menuItems.length - 1 && (
            <div className="ml-[19px] py-1">
              <div className="w-0.5 h-10 border-l-2 border-dotted border-gray-300"></div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}