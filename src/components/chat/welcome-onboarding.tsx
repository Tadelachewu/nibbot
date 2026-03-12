"use client";

import { Info, MapPin, CreditCard, Landmark, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Language, UI_STRINGS } from '@/lib/i18n';

interface WelcomeOnboardingProps {
  onAction: (action: string) => void;
  language: Language;
}

export function WelcomeOnboarding({ onAction, language }: WelcomeOnboardingProps) {
  const t = UI_STRINGS[language];
  
  const quickActions = [
    {
      icon: <MapPin className="w-4 h-4" />,
      label: t.findBranch,
      query: t.findBranchQuery
    },
    {
      icon: <Landmark className="w-4 h-4" />,
      label: t.openAccount,
      query: t.openAccountQuery
    },
    {
      icon: <CreditCard className="w-4 h-4" />,
      label: t.applyLoan,
      query: t.applyLoanQuery
    },
    {
      icon: <Info className="w-4 h-4" />,
      label: t.checkBalance,
      query: t.checkBalanceQuery
    }
  ];

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] py-8 px-4 text-center max-w-xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="space-y-4">
        <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center text-primary-foreground text-3xl font-bold shadow-xl mx-auto ring-4 ring-primary/10">
          N
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-headline font-bold text-primary tracking-tight">{t.welcome}</h2>
          <p className="text-muted-foreground text-base leading-relaxed">
            {t.subWelcome}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
        {quickActions.map((action, idx) => (
          <Button
            key={idx}
            variant="outline"
            className="h-auto py-4 px-4 flex flex-col items-center gap-2 justify-center border-accent/20 hover:border-accent hover:bg-accent/5 group transition-all"
            onClick={() => onAction(action.query)}
          >
            <div className="p-2 bg-accent/10 rounded-full text-accent group-hover:bg-accent group-hover:text-white transition-colors">
              {action.icon}
            </div>
            <span className="text-xs font-semibold text-primary/80 group-hover:text-primary">{action.label}</span>
          </Button>
        ))}
      </div>

      <div className="flex items-center gap-4 text-[10px] text-muted-foreground uppercase tracking-widest pt-4">
        <div className="flex items-center gap-1">
          <ShieldCheck className="w-3 h-3" />
          {t.secure}
        </div>
        <div className="w-1 h-1 bg-muted-foreground/30 rounded-full" />
        <div>{t.powered}</div>
      </div>
    </div>
  );
}
