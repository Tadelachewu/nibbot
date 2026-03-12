"use client";

import { ShieldCheck, Info, Headset, Languages } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from '@/components/ui/separator';
import { Language, UI_STRINGS } from '@/lib/i18n';

interface HeaderProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
}

export function Header({ language, onLanguageChange }: HeaderProps) {
  const t = UI_STRINGS[language];

  return (
    <header className="border-b bg-card px-4 py-3 flex items-center justify-between shadow-sm sticky top-0 z-10">
      <div className="flex items-center gap-2">
        <div className="bg-primary w-10 h-10 rounded-lg flex items-center justify-center text-primary-foreground font-bold text-xl">
          N
        </div>
        <div>
          <h1 className="font-headline font-bold text-lg text-primary tracking-tight">NibGenie AI</h1>
          <p className="text-xs text-muted-foreground font-medium">{t.assistantLabel}</p>
        </div>
      </div>
      
      <div className="flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-2">
              <Languages className="w-4 h-4" />
              <span className="hidden sm:inline">{language === 'en' ? 'English' : 'አማርኛ'}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onLanguageChange('en')}>
              English
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onLanguageChange('am')}>
              አማርኛ (Amharic)
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Dialog>
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary transition-colors">
              <ShieldCheck className="w-5 h-5" />
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-primary" />
                {t.privacy}
              </DialogTitle>
              <DialogDescription>
                How we protect your data at Nib International Bank.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 text-sm leading-relaxed py-4">
              <div>
                <h4 className="font-semibold text-primary mb-1">Data Protection</h4>
                <p>All conversations are encrypted in transit. We do not store sensitive personal banking identifiers like full PINs or clear-text passwords.</p>
              </div>
              <Separator />
              <div>
                <h4 className="font-semibold text-primary mb-1">Security Standards</h4>
                <p>NibGenie AI adheres to the bank's strict cybersecurity protocols and international standards for financial data handling.</p>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog>
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary transition-colors">
              <Info className="w-5 h-5" />
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t.about}</DialogTitle>
              <DialogDescription>
                Version 1.2.0 - Powered by advanced GenAI
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2 py-4">
              <p className="text-sm">NibGenie AI is your 24/7 companion for:</p>
              <ul className="text-sm list-disc pl-5 space-y-1">
                <li>Finding branch locations and hours</li>
                <li>Learning about account types and loans</li>
                <li>Guidance on checking balances</li>
                <li>Service application prerequisites</li>
              </ul>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="hidden sm:flex items-center gap-2 border-primary text-primary hover:bg-primary/10">
              <Headset className="w-4 h-4" />
              {t.liveAgent}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Connect to a Human Agent</DialogTitle>
              <DialogDescription>
                Transferring your request...
              </DialogDescription>
            </DialogHeader>
            <div className="py-6 text-center space-y-4">
              <div className="bg-secondary p-6 rounded-full w-20 h-20 flex items-center justify-center mx-auto">
                <Headset className="w-10 h-10 text-primary animate-pulse" />
              </div>
              <p className="text-sm font-medium">All our agents are currently assisting other customers. Your current wait time is approximately 3 minutes.</p>
              <Button className="w-full">Wait for Agent</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </header>
  );
}
