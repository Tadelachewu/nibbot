
"use client";

import { cn } from '@/lib/utils';
import { MapPin, Clock, ExternalLink, FileText, CheckCircle2, ChevronDown, ChevronUp, Table as TableIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Language, UI_STRINGS } from '@/lib/i18n';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useState } from 'react';

export type MessageType = {
  id: string;
  content: string;
  role: 'user' | 'bot';
  timestamp: Date;
  data?: any;
};

interface ChatMessageProps {
  message: MessageType;
  language: Language;
}

export function ChatMessage({ message, language }: ChatMessageProps) {
  const isBot = message.role === 'bot';
  const t = UI_STRINGS[language];

  return (
    <div className={cn("flex flex-col", isBot ? "items-start" : "items-end")}>
      <div className={cn("flex max-w-[85%] gap-3", !isBot && "flex-row-reverse")}>
        {isBot && (
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold shrink-0 shadow-sm">
            N
          </div>
        )}
        <div className="flex flex-col gap-2">
          <div
            className={cn(
              "px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm whitespace-pre-wrap",
              isBot 
                ? "bg-card text-foreground rounded-tl-none border" 
                : "bg-primary text-primary-foreground rounded-tr-none"
            )}
          >
            {message.content}
          </div>
          
          {/* Enhanced Content for Bot Responses */}
          {isBot && message.data && (
            <div className="mt-2 space-y-3 w-full">
              {/* Table rendering (e.g., Exchange Rates) */}
              {message.data.type === 'table' && message.data.rates && (
                <Card className="overflow-hidden border-accent/20">
                  <div className="bg-primary/5 p-2 flex items-center gap-2 border-b text-[10px] font-bold text-primary uppercase tracking-tighter">
                    <TableIcon className="w-3 h-3" />
                    {t.exchangeRate}
                  </div>
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent bg-muted/20">
                        <TableHead className="h-8 text-[10px] font-bold">CUR</TableHead>
                        <TableHead className="h-8 text-[10px] font-bold">BUY</TableHead>
                        <TableHead className="h-8 text-[10px] font-bold">SELL</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {message.data.rates.map((rate: any, idx: number) => (
                        <TableRow key={idx} className="h-8">
                          <TableCell className="py-1 text-[10px] font-medium">{rate.currency}</TableCell>
                          <TableCell className="py-1 text-[10px] font-mono text-green-600">{rate.buy}</TableCell>
                          <TableCell className="py-1 text-[10px] font-mono text-red-600">{rate.sell}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Card>
              )}

              {/* FAQ Accordion rendering */}
              {message.data.type === 'faq' && message.data.faqs && (
                <Card className="border-accent/20">
                  <Accordion type="single" collapsible className="w-full">
                    {message.data.faqs.map((faq: any, idx: number) => (
                      <AccordionItem key={idx} value={`item-${idx}`} className="border-b last:border-0 px-3">
                        <AccordionTrigger className="text-[11px] py-3 font-semibold text-primary hover:no-underline text-left">
                          {faq.question[language]}
                        </AccordionTrigger>
                        <AccordionContent className="text-[10px] text-muted-foreground leading-relaxed">
                          {faq.answer[language]}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </Card>
              )}

              {/* Branch Information */}
              {message.data.type === 'branch' && message.data.branches && (
                <div className="grid gap-2 sm:grid-cols-2">
                  {message.data.branches.map((branch: any, idx: number) => (
                    <Card key={idx} className="bg-card/50 overflow-hidden border-accent/20">
                      <CardContent className="p-3 space-y-2">
                        <div className="flex items-center gap-2 font-semibold text-primary text-xs uppercase tracking-wider">
                          <MapPin className="w-3 h-3" />
                          {branch.name}
                        </div>
                        <p className="text-xs text-muted-foreground">{branch.address}</p>
                        <div className="flex items-start gap-2 text-[10px] text-muted-foreground bg-secondary/50 p-1.5 rounded">
                          <Clock className="w-3 h-3 shrink-0" />
                          <span>{branch.hours}</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {/* Application Guidance */}
              {message.data.type === 'guidance' && message.data.prerequisites && (
                <div className="bg-card border-l-4 border-accent p-4 rounded-r-lg space-y-3 shadow-sm">
                  <h4 className="font-semibold text-xs flex items-center gap-2 text-primary uppercase">
                    <FileText className="w-4 h-4" />
                    {t.prerequisites}
                  </h4>
                  <ul className="space-y-1.5">
                    {message.data.prerequisites.map((item: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2 text-xs">
                        <CheckCircle2 className="w-3 h-3 text-accent mt-0.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Portal Redirection */}
              {message.data.type === 'portal' && (
                <Button 
                  asChild 
                  variant="outline" 
                  size="sm" 
                  className="w-full border-accent text-accent hover:bg-accent/5 gap-2"
                >
                  <a href={message.data.link} target="_blank" rel="noopener noreferrer">
                    {message.data.label}
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </Button>
              )}
            </div>
          )}

          <span className="text-[10px] text-muted-foreground px-1 self-start">
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
    </div>
  );
}
