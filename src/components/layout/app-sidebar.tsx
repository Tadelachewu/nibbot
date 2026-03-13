"use client";

import { useMemo, useEffect, useState } from 'react';
import {
  Building2,
  RefreshCcw,
  Bell,
  HelpCircle,
  Info,
  ChevronRight,
  ShieldCheck,
  ChevronDown,
  BookOpen,
  MessageCircleQuestion
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton
} from '@/components/ui/sidebar';
import { Language, UI_STRINGS } from '@/lib/i18n';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { localStore } from '@/lib/localStore';

interface AppSidebarAction {
  type: 'exchangeRates' | 'notify' | 'faqs' | 'aboutUs' | 'service' | 'branch' | 'other' | 'bankServicesInfo' | 'selfService' | 'askQuestion';
  query: string;
  payload?: any;
}

interface AppSidebarProps {
  language: Language;
  onAction: (action: AppSidebarAction) => void;
}

export function AppSidebar({ language, onAction }: AppSidebarProps) {
  const [services, setServices] = useState<any[]>([]);
  const t = UI_STRINGS[language];

  useEffect(() => {
    const loadServices = () => {
      setServices(localStore.getServices());
    };
    loadServices();
    window.addEventListener('storage', loadServices);
    return () => window.removeEventListener('storage', loadServices);
  }, []);

  const bankInfoServices = useMemo(() => services?.filter(s => s.category === 'Bank Service Info') || [], [services]);
  const selfServices = useMemo(() => services?.filter(s => s.category === 'Self Service') || [], [services]);

  const mainCategories = [
    { 
      label: t.bankServices, 
      type: 'bankServicesInfo' as const, 
      icon: <Building2 className="w-4 h-4" />,
      items: bankInfoServices
    },
    { 
      label: t.selfService, 
      type: 'selfService' as const, 
      icon: <ShieldCheck className="w-4 h-4" />,
      items: selfServices
    }
  ];

  const resources = [
    { icon: <RefreshCcw className="w-4 h-4" />, label: t.exchangeRate, query: "Latest Exchange Rates", type: 'exchangeRates' as const },
    { icon: <MessageCircleQuestion className="w-4 h-4" />, label: t.askQuestion, query: "Ask a Question", type: 'askQuestion' as const },
    { icon: <Bell className="w-4 h-4" />, label: t.notifyUs, query: "Notify Bank", type: 'notify' as const },
    { icon: <Info className="w-4 h-4" />, label: t.aboutUs, query: "About Nib Bank", type: 'aboutUs' as const }
  ];

  return (
    <Sidebar className="border-r border-border">
      <SidebarHeader className="p-6 border-b">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-xl shadow-lg">
            N
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-lg text-primary leading-tight">{t.chatbot}</span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">{t.assistantLabel}</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="p-4 overflow-y-auto">
        {/* Dynamic Categorized Services */}
        {mainCategories.map((cat) => (
          <Collapsible key={cat.label} defaultOpen className="mb-2">
            <CollapsibleTrigger asChild>
              <SidebarMenuButton className="h-11 w-full justify-between hover:bg-primary/5 px-3">
                <div className="flex items-center gap-3 font-bold text-primary">
                  {cat.icon}
                  <span className="text-sm">{cat.label}</span>
                </div>
                <ChevronDown className="w-4 h-4 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180" />
              </SidebarMenuButton>
            </CollapsibleTrigger>
            <CollapsibleContent className="pl-6 space-y-1 mt-1 border-l-2 border-primary/10 ml-5">
              {cat.items.length === 0 ? (
                <p className="text-[10px] text-muted-foreground italic py-2 pl-2">None configured...</p>
              ) : (
                cat.items.map((item: any) => (
                  <SidebarMenuButton
                    key={item.id}
                    onClick={() => onAction({ type: 'service', query: item.title?.en, payload: item })}
                    className="h-9 w-full justify-between gap-3 hover:bg-primary/5 group px-3"
                  >
                    <span className="font-medium text-xs truncate">{item.title?.en}</span>
                    <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </SidebarMenuButton>
                ))
              )}
            </CollapsibleContent>
          </Collapsible>
        ))}

        {/* FAQ Explorer */}
        <Collapsible defaultOpen className="mb-2">
          <CollapsibleTrigger asChild>
            <SidebarMenuButton className="h-11 w-full justify-between hover:bg-primary/5 px-3">
              <div className="flex items-center gap-3 font-bold text-primary">
                <HelpCircle className="w-4 h-4" />
                <span className="text-sm">{t.faqs}</span>
              </div>
              <ChevronDown className="w-4 h-4 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180" />
            </SidebarMenuButton>
          </CollapsibleTrigger>
          <CollapsibleContent className="pl-6 space-y-1 mt-1 border-l-2 border-primary/10 ml-5">
            {/* General FAQ Trigger */}
            <SidebarMenuButton
              onClick={() => onAction({ type: 'faqs', query: "General FAQs", payload: { serviceId: 'general' } })}
              className="h-9 w-full justify-between gap-3 hover:bg-primary/5 group px-3"
            >
              <div className="flex items-center gap-2">
                <BookOpen className="w-3 h-3 text-primary/60" />
                <span className="font-medium text-xs">General FAQs</span>
              </div>
              <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
            </SidebarMenuButton>

            {/* Per-Service FAQ Triggers */}
            {bankInfoServices.map((svc: any) => (
              <SidebarMenuButton
                key={`faq-${svc.id}`}
                onClick={() => onAction({ type: 'faqs', query: `${svc.title.en} FAQs`, payload: { serviceId: svc.id, title: svc.title.en } })}
                className="h-9 w-full justify-between gap-3 hover:bg-primary/5 group px-3"
              >
                <span className="font-medium text-xs truncate">{svc.title.en}</span>
                <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
              </SidebarMenuButton>
            ))}
          </CollapsibleContent>
        </Collapsible>

        <div className="my-6 border-t border-border/50" />

        {/* Global Common Menu */}
        <SidebarGroup>
          <SidebarGroupLabel className="px-2 pb-2 text-xs font-bold text-muted-foreground uppercase tracking-wider">
            {t.menu}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {resources.map((item, idx) => (
                <SidebarMenuItem key={idx}>
                  <SidebarMenuButton
                    onClick={() => onAction({ type: item.type, query: item.query })}
                    className="h-10 w-full justify-start gap-3 hover:bg-primary/5 group"
                  >
                    <div className="text-primary opacity-70 group-hover:opacity-100">
                      {item.icon}
                    </div>
                    <span className="font-semibold text-sm">{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <div className="mt-auto p-6 border-t bg-muted/30">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-xs font-medium text-muted-foreground">{t.statusOnline}</span>
        </div>
      </div>
    </Sidebar>
  );
}