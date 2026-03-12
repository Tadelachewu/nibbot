
"use client";

import { useMemo } from 'react';
import {
  Building2,
  UserCog,
  RefreshCcw,
  Bell,
  HelpCircle,
  Info,
  ChevronRight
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
import {
  useCollection,
  useFirestore
} from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Language, UI_STRINGS } from '@/lib/i18n';

interface AppSidebarAction {
  type: 'exchangeRates' | 'notify' | 'faqs' | 'aboutUs' | 'service' | 'branch' | 'other' | 'bankServicesInfo' | 'selfService';
  query: string;
  payload?: any;
}

interface AppSidebarProps {
  language: Language;
  onAction: (action: AppSidebarAction) => void;
}

export function AppSidebar({ language, onAction }: AppSidebarProps) {
  const db = useFirestore();
  const t = UI_STRINGS[language];

  const servicesQuery = useMemo(() => query(collection(db!, 'services'), orderBy('category', 'asc')), [db]);
  const { data: services } = useCollection(servicesQuery);

  const groupedServices = useMemo(() => {
    if (!services) return {};
    return services.reduce((acc: any, service) => {
      const cat = service.category || 'Other';
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(service);
      return acc;
    }, {});
  }, [services]);

  const defaultItems = [
    { icon: <Building2 />, label: 'Bank Services Info', query: "Bank Services Info", type: 'bankServicesInfo' as const },
    { icon: <UserCog />, label: 'Self Service', query: "Self Service", type: 'selfService' as const },
    { icon: <RefreshCcw />, label: t.exchangeRate, query: "Latest Exchange Rates", type: 'exchangeRates' as const },
    { icon: <Bell />, label: t.notifyUs, query: "Notify Bank", type: 'notify' as const },
    { icon: <HelpCircle />, label: t.faqs, query: "Frequently Asked Questions", type: 'faqs' as const },
    { icon: <Info />, label: t.aboutUs, query: "About Nib Bank", type: 'aboutUs' as const }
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
        {/* Dynamic Categories */}
        {Object.entries(groupedServices).map(([category, items]: [string, any]) => (
          <SidebarGroup key={category} className="mb-4">
            <SidebarGroupLabel className="px-2 pb-2 text-xs font-bold text-primary uppercase tracking-wider flex items-center gap-2">
              <span className="w-1 h-1 rounded-full bg-primary" />
              {category}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {items.map((item: any) => (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton
                      onClick={() => onAction({ type: 'service', query: item.title?.[language] || item.title?.['en'], payload: item })}
                      className="h-10 w-full justify-between gap-3 hover:bg-primary/5 group"
                    >
                      <span className="font-medium text-sm truncate">{item.title?.[language] || item.title?.['en']}</span>
                      <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}

        {/* Default Common Menu */}
        <SidebarGroup>
          <SidebarGroupLabel className="px-2 pb-2 text-xs font-bold text-muted-foreground uppercase tracking-wider">
            {t.menu}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {defaultItems.map((item, idx) => (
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
