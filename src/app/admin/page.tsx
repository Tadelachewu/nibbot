
"use client";

import { useState, useEffect, useMemo } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useTheme } from 'next-themes';
import {
  Plus,
  Trash2,
  Save,
  MessageSquare,
  Info,
  RefreshCcw,
  Bell,
  Sun,
  Moon,
  ArrowLeft,
  Settings2,
  ShieldCheck,
  FileText,
  Link as LinkIcon
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Language, UI_STRINGS } from '@/lib/i18n';
import { Checkbox } from '@/components/ui/checkbox';
import { RichTextEditor } from '@/components/ui/rich-text-editor';
import { localStore } from '@/lib/localStore';

const CURRENCIES = ["USD", "EUR", "GBP", "AED", "SAR", "ETB", "KES", "DJF"];
const SERVICE_CATEGORIES = ["Bank Service Info", "Self Service"];
const DEFAULT_KYC = ["account", "phone", "pin", "otp", "document"];

export default function AdminPage() {
  const { toast } = useToast();
  const { theme, setTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('faqs');
  const [adminLanguage] = useState<Language>('en');

  const t = UI_STRINGS[adminLanguage];

  // Local Data State
  const [faqs, setFaqs] = useState<any[]>([]);
  const [aboutUs, setAboutUs] = useState<any>(null);
  const [rates, setRates] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);

  // Load Initial Data
  useEffect(() => {
    setFaqs(localStore.getFaqs());
    setAboutUs(localStore.getAboutUs());
    setRates(localStore.getRates());
    setServices(localStore.getServices());
    setNotifications(localStore.getNotifications());
  }, []);

  // Form States
  const [newFaq, setNewFaq] = useState({ qEn: '', aEn: '', order: 0 });
  const [editingAbout, setEditingAbout] = useState({ en: '' });
  const [newRate, setNewRate] = useState({ currency: '', buy: '', sell: '' });
  const [customKycName, setCustomKycName] = useState('');
  const [newService, setNewService] = useState({ 
    titleEn: '', 
    contentEn: '',
    category: SERVICE_CATEGORIES[0],
    kyc: [] as string[],
    dataSource: 'manual' as const,
    apiUrl: ''
  });

  const allAvailableKyc = useMemo(() => {
    const fromServices = services?.flatMap(s => s.kycRequirements || []) || [];
    return Array.from(new Set([...DEFAULT_KYC, ...fromServices])).filter(Boolean);
  }, [services]);

  const handleAddFaq = () => {
    if (!newFaq.qEn || !newFaq.aEn) {
      toast({ variant: "destructive", title: "Question and Answer required" });
      return;
    }
    localStore.addFaq({
      question: { en: newFaq.qEn },
      answer: { en: newFaq.aEn },
      order: Number(newFaq.order)
    });
    setFaqs(localStore.getFaqs());
    setNewFaq({ qEn: '', aEn: '', order: 0 });
    toast({ title: "FAQ Added" });
  };

  const handleUpdateAbout = () => {
    localStore.setAboutUs(editingAbout.en || aboutUs?.content?.en || '');
    setAboutUs(localStore.getAboutUs());
    toast({ title: "About Us Updated" });
  };

  const handleAddRate = () => {
    if (!newRate.currency || !newRate.buy || !newRate.sell) {
      toast({ variant: "destructive", title: "Please fill all fields" });
      return;
    }
    localStore.addRate({
      currency: newRate.currency,
      buy: newRate.buy,
      sell: newRate.sell
    });
    setRates(localStore.getRates());
    setNewRate({ currency: '', buy: '', sell: '' });
    toast({ title: "Rate Added" });
  };

  const handleAddService = () => {
    if (!newService.titleEn) {
      toast({ variant: "destructive", title: "Title required" });
      return;
    }
    localStore.addService({
      title: { en: newService.titleEn },
      category: newService.category,
      kycRequirements: newService.category === 'Self Service' ? newService.kyc : [],
      dataSource: newService.apiUrl ? 'api' : 'manual',
      apiUrl: newService.apiUrl,
      manualContent: { en: newService.contentEn }
    });
    setServices(localStore.getServices());
    setNewService({ titleEn: '', contentEn: '', category: SERVICE_CATEGORIES[0], kyc: [], dataSource: 'manual', apiUrl: '' });
    toast({ title: "Service Added" });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="h-16 border-b bg-background/95 backdrop-blur sticky top-0 z-40 px-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm shadow-sm">N</div>
          <h1 className="text-xl font-bold text-primary">{t.adminDashboard}</h1>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" asChild className="gap-2">
            <a href="/"><ArrowLeft className="w-4 h-4" /> {t.chatbot}</a>
          </Button>
          <Button variant="outline" size="icon" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0 text-accent" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100 text-accent" />
          </Button>
        </div>
      </header>

      <main className="container mx-auto p-8 max-w-6xl">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 h-12">
            <TabsTrigger value="faqs" className="gap-2"><MessageSquare className="w-4 h-4" /> {t.faqs}</TabsTrigger>
            <TabsTrigger value="about" className="gap-2"><Info className="w-4 h-4" /> {t.aboutUs}</TabsTrigger>
            <TabsTrigger value="rates" className="gap-2"><RefreshCcw className="w-4 h-4" /> {t.exchangeRate}</TabsTrigger>
            <TabsTrigger value="services" className="gap-2"><Settings2 className="w-4 h-4" /> Services</TabsTrigger>
            <TabsTrigger value="notifications" className="gap-2"><Bell className="w-4 h-4" /> Reports</TabsTrigger>
          </TabsList>

          <TabsContent value="services">
            <Card>
              <CardHeader>
                <CardTitle>Banking Services Configuration</CardTitle>
                <CardDescription>Configure services in English. The bot translates automatically for customers.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border p-6 rounded-lg bg-muted/20">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase text-muted-foreground">Category</label>
                      <Select value={newService.category} onValueChange={val => setNewService({...newService, category: val})}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>{SERVICE_CATEGORIES.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <Input placeholder="Service Title" value={newService.titleEn} onChange={e => setNewService({...newService, titleEn: e.target.value})} />
                    
                    {newService.category === 'Self Service' && (
                      <div className="space-y-2 pt-2 border-t">
                        <label className="text-xs font-bold flex items-center gap-2"><LinkIcon className="w-3 h-3"/> API Endpoint (Optional)</label>
                        <Input placeholder="https://api.nibbank.com/v1/..." value={newService.apiUrl} onChange={e => setNewService({...newService, apiUrl: e.target.value})} />
                      </div>
                    )}
                  </div>
                  
                  <div className="space-y-4">
                    {newService.category === 'Self Service' ? (
                      <div className="space-y-4">
                        <label className="text-xs font-bold flex items-center gap-2 text-primary"><ShieldCheck className="w-4 h-4"/> Authentication Sequence</label>
                        <div className="grid grid-cols-1 gap-2 p-4 border rounded-md bg-background max-h-[250px] overflow-y-auto">
                          {allAvailableKyc.map(k => (
                            <div key={k} className="flex items-center justify-between border-b last:border-0 pb-1">
                              <div className="flex items-center space-x-2">
                                <Checkbox checked={newService.kyc.includes(k)} onCheckedChange={(checked) => {
                                  const next = checked ? [...newService.kyc, k] : newService.kyc.filter(x => x !== k);
                                  setNewService({...newService, kyc: next});
                                }} />
                                <span className="text-xs capitalize">{k}</span>
                              </div>
                              {newService.kyc.includes(k) && <Badge variant="secondary" className="text-[9px]">Step {newService.kyc.indexOf(k) + 1}</Badge>}
                            </div>
                          ))}
                          <div className="flex gap-2 pt-2 border-t mt-2">
                            <Input placeholder="Custom Step..." value={customKycName} onChange={e => setCustomKycName(e.target.value)} className="h-8 text-xs" />
                            <Button size="sm" onClick={() => {
                              if (!customKycName.trim()) return;
                              setNewService(p => ({ ...p, kyc: [...p.kyc, customKycName.trim()] }));
                              setCustomKycName('');
                            }} className="h-8"><Plus className="w-3 h-3"/></Button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <label className="text-xs font-bold flex items-center gap-2"><FileText className="w-3 h-3"/> Service Content</label>
                        <RichTextEditor value={newService.contentEn} onChange={val => setNewService({...newService, contentEn: val})} />
                      </div>
                    )}
                    <Button onClick={handleAddService} className="w-full h-11 font-bold mt-2"><Plus className="w-4 h-4 mr-2" /> Create Service</Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {services.map(s => (
                    <div key={s.id} className="p-4 border rounded-xl relative group">
                      <Button variant="ghost" size="icon" className="absolute top-2 right-2 opacity-0 group-hover:opacity-100" onClick={() => { localStore.deleteService(s.id); setServices(localStore.getServices()); }}>
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                      <Badge variant="outline" className="mb-2">{s.category}</Badge>
                      <p className="font-bold text-sm text-primary">{s.title.en}</p>
                      {s.category === 'Self Service' ? (
                        <div className="mt-2 flex gap-1 flex-wrap">
                          {s.kycRequirements?.map((k: string, i: number) => <Badge key={k} className="text-[8px]">{i+1}. {k}</Badge>)}
                        </div>
                      ) : (
                        <div className="text-[10px] text-muted-foreground line-clamp-2 mt-1" dangerouslySetInnerHTML={{ __html: s.manualContent?.en }} />
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="faqs">
            <Card>
              <CardHeader>
                <CardTitle>{t.faqs}</CardTitle>
                <CardDescription>Enter FAQs in English only.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4 border p-6 rounded-lg bg-muted/20">
                  <Input placeholder="Question" value={newFaq.qEn} onChange={e => setNewFaq({ ...newFaq, qEn: e.target.value })} />
                  <Textarea placeholder="Answer" value={newFaq.aEn} onChange={e => setNewFaq({ ...newFaq, aEn: e.target.value })} />
                  <div className="flex gap-4">
                    <Input type="number" placeholder="Order" value={newFaq.order} className="w-32" onChange={e => setNewFaq({ ...newFaq, order: Number(e.target.value) })} />
                    <Button onClick={handleAddFaq} className="flex-1"><Plus className="w-4 h-4 mr-2" /> Add FAQ</Button>
                  </div>
                </div>
                <div className="space-y-2">
                  {faqs.map(faq => (
                    <div key={faq.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="max-w-[80%]">
                        <p className="font-semibold text-sm">{faq.question.en}</p>
                        <p className="text-xs text-muted-foreground truncate">{faq.answer.en}</p>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => { localStore.deleteFaq(faq.id); setFaqs(localStore.getFaqs()); }}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="about">
            <Card>
              <CardHeader>
                <CardTitle>{t.aboutUs}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea className="min-h-[200px]" placeholder={aboutUs?.content?.en} onChange={e => setEditingAbout({ en: e.target.value })} />
                <Button onClick={handleUpdateAbout} className="w-full"><Save className="w-4 h-4 mr-2" /> Update Content</Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="rates">
            <Card>
              <CardHeader><CardTitle>{t.exchangeRate}</CardTitle></CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 border p-6 rounded-lg bg-muted/20 items-end">
                  <div className="space-y-2">
                    <label className="text-xs font-bold">Currency</label>
                    <Select onValueChange={(val) => setNewRate({ ...newRate, currency: val })} value={newRate.currency}>
                      <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>{CURRENCIES.map(curr => <SelectItem key={curr} value={curr}>{curr}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <Input placeholder="Buy" value={newRate.buy} onChange={e => setNewRate({ ...newRate, buy: e.target.value })} />
                  <Input placeholder="Sell" value={newRate.sell} onChange={e => setNewRate({ ...newRate, sell: e.target.value })} />
                  <Button onClick={handleAddRate}><Plus className="w-4 h-4 mr-2" /> Add</Button>
                </div>
                <Table>
                  <TableHeader><TableRow><TableHead>CUR</TableHead><TableHead>BUY</TableHead><TableHead>SELL</TableHead><TableHead></TableHead></TableRow></TableHeader>
                  <TableBody>
                    {rates.map(r => (
                      <TableRow key={r.id}>
                        <TableCell className="font-bold">{r.currency}</TableCell>
                        <TableCell className="text-green-600 font-mono">{r.buy}</TableCell>
                        <TableCell className="text-red-600 font-mono">{r.sell}</TableCell>
                        <TableCell><Button variant="ghost" size="icon" onClick={() => { localStore.deleteRate(r.id); setRates(localStore.getRates()); }}><Trash2 className="w-4 h-4 text-destructive" /></Button></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications">
            <Card>
              <CardHeader><CardTitle>User Feedback & Reports</CardTitle></CardHeader>
              <CardContent>
                <Table>
                  <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Type</TableHead><TableHead>Message</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {notifications.map(n => (
                      <TableRow key={n.id}>
                        <TableCell className="text-xs">{new Date(n.timestamp).toLocaleString()}</TableCell>
                        <TableCell><Badge variant="outline">{n.type}</Badge></TableCell>
                        <TableCell className="text-sm">{n.message}</TableCell>
                        <TableCell><Badge>{n.status}</Badge></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
