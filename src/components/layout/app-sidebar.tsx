
"use client";

import { 
  Building2, 
  UserCog, 
  RefreshCcw, 
  Bell, 
  HelpCircle, 
  Info, 
  MessageSquareText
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
import { cn } from '@/lib/utils';

interface AppSidebarProps {
  language: Language;
  onAction: (action: string) => void;
}

export function AppSidebar({ language, onAction }: AppSidebarProps) {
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
    }
  ];

  return (
    <Sidebar className="border-r border-border">
      <SidebarHeader className="p-6 border-b">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-xl shadow-lg">
            N
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-lg text-primary leading-tight">NibGenie</span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">AI Assistant</span>
          </div>
        </div>
      </SidebarHeader>
      
      <SidebarContent className="p-4">
        <SidebarGroup>
          <SidebarGroupLabel className="px-2 pb-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">
            {t.menu}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="relative">
              {/* Vertical Dotted Line */}
              <div className="absolute left-[20px] top-4 bottom-4 w-0.5 border-l-2 border-dotted border-primary/20 -z-10" />
              
              {menuItems.map((item, idx) => (
                <SidebarMenuItem key={idx} className="mb-2">
                  <SidebarMenuButton 
                    onClick={() => onAction(item.query)}
                    className="h-12 w-full justify-start gap-4 hover:bg-primary/5 hover:text-primary transition-all group"
                  >
                    <div className="w-10 h-10 rounded-full border-2 border-primary/10 bg-background flex items-center justify-center text-primary group-hover:border-primary group-hover:bg-primary/10 transition-colors shrink-0">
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
