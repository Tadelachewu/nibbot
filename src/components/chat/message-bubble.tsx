"use client";

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { BrainCircuit, ExternalLink, Table as TableIcon, ChevronDown, ChevronUp, MessageCircleQuestion } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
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

export type MessageType = {
  id: string;
  content: string;
  role: 'user' | 'bot';
  timestamp: Date;
  data?: any;
  reasoning_details?: any;
};

interface ChatMessageProps {
  message: MessageType;
  language: Language;
}

const TRUNCATE_THRESHOLD = 400;

export function ChatMessage({ message, language }: ChatMessageProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const isBot = message.role === 'bot';
  const t = UI_STRINGS[language];

  const hasHtml = message.content?.includes('<') && message.content?.includes('>');
  const shouldTruncate = message.content?.length > TRUNCATE_THRESHOLD;
  const isTruncated = shouldTruncate && !isExpanded;

  return (
    <div className={cn("flex flex-col", isBot ? "items-start" : "items-end")}>
      <div className={cn("flex max-w-[85%] gap-3", !isBot && "flex-row-reverse")}>
        {isBot && (
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold shrink-0 shadow-sm">
            N
          </div>
        )}
        <div className="flex flex-col gap-2">
          {/* Main Content Bubble */}
          <div
            className={cn(
              "px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm whitespace-pre-wrap relative group transition-all duration-300",
              isBot 
                ? "bg-card text-foreground rounded-tl-none border" 
                : "bg-primary text-primary-foreground rounded-tr-none",
              isTruncated && "max-h-[180px] overflow-hidden"
            )}
          >
            {hasHtml ? (
              <div 
                className="prose prose-sm dark:prose-invert max-w-none"
                dangerouslySetInnerHTML={{ __html: message.content }} 
              />
            ) : (
              isTruncated ? `${message.content.substring(0, TRUNCATE_THRESHOLD)}...` : message.content
            )}
            
            {/* Gradient Overlay for Truncated Content */}
            {isTruncated && (
              <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-card to-transparent pointer-events-none" />
            )}

            {/* Reasoning Indicator */}
            {isBot && message.reasoning_details && (
              <div className="mt-2 pt-2 border-t border-muted flex items-center gap-1.5 text-[10px] text-muted-foreground opacity-60 italic">
                <BrainCircuit className="w-3 h-3" />
                Deep analysis applied
              </div>
            )}
          </div>

          {/* Read More / Less Toggle */}
          {shouldTruncate && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              className="h-6 px-2 text-[10px] text-primary hover:bg-primary/5 self-start font-bold uppercase tracking-wider"
            >
              {isExpanded ? (
                <><ChevronUp className="w-3 h-3 mr-1" /> {t.readLess}</>
              ) : (
                <><ChevronDown className="w-3 h-3 mr-1" /> {t.readMore}</>
              )}
            </Button>
          )}
          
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
                <div className="space-y-3">
                  <Card className="border-accent/20">
                    <Accordion type="single" collapsible className="w-full">
                      {message.data.faqs.map((faq: any, idx: number) => (
                        <AccordionItem key={idx} value={`item-${idx}`} className="border-b last:border-0 px-3">
                          <AccordionTrigger className="text-[11px] py-3 font-semibold text-primary hover:no-underline text-left">
                            {faq.question[language] || faq.question['en']}
                          </AccordionTrigger>
                          <AccordionContent className="text-[10px] text-muted-foreground leading-relaxed prose prose-sm max-w-none">
                            <div dangerouslySetInnerHTML={{ __html: faq.answer[language] || faq.answer['en'] }} />
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </Card>
                  
                  {message.data.showAskCta && (
                    <Button 
                      onClick={message.data.onAskClick}
                      variant="outline" 
                      size="sm" 
                      className="w-full bg-accent/5 border-accent/30 text-accent hover:bg-accent/10 gap-2 text-[10px] h-9"
                    >
                      <MessageCircleQuestion className="w-3.5 h-3.5" />
                      {t.faqCta}
                    </Button>
                  )}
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