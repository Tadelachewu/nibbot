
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
  Link as LinkIcon,
  HelpCircle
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
  const [knownKycSteps, setKnownKycSteps] = useState<string[]>([]);

  // Load Initial Data
  useEffect(() => {
    setFaqs(localStore.getFaqs());
    setAboutUs(localStore.getAboutUs());
    setRates(localStore.getRates());
    setServices(localStore.getServices());
    setNotifications(localStore.getNotifications());
    setKnownKycSteps(localStore.getKnownKycSteps());
  }, []);

  // Filtered services for FAQ association
  const infoServices = useMemo(() => 
    services.filter(s => s.category === 'Bank Service Info'), 
    [services]
  );

  // Form States
  const [newFaq, setNewFaq] = useState({ qEn: '', aEn: '', order: 0, serviceId: 'general' });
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

  // Dynamically derive available KYC steps from defaults + existing services + globally known custom steps
  const allAvailableKyc = useMemo(() => {
    const fromServices = services?.flatMap(s => s.kycRequirements || []) || [];
    return Array.from(new Set([...DEFAULT_KYC, ...knownKycSteps, ...fromServices])).filter(Boolean);
  }, [services, knownKycSteps]);

  const handleAddFaq = () => {
    if (!newFaq.qEn || !newFaq.aEn) {
      toast({ variant: "destructive", title: "Question and Answer required" });
      return;
    }
    localStore.addFaq({
      question: { en: newFaq.qEn },
      answer: { en: newFaq.aEn },
      order: Number(newFaq.order),
      serviceId: newFaq.serviceId
    });
    setFaqs(localStore.getFaqs());
    setNewFaq({ qEn: '', aEn: '', order: 0, serviceId: 'general' });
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
    
    const cleanKyc = newService.category === 'Self Service' ? newService.kyc.filter(Boolean) : [];

    localStore.addService({
      title: { en: newService.titleEn },
      category: newService.category,
      kycRequirements: cleanKyc,
      dataSource: newService.apiUrl ? 'api' : 'manual',
      apiUrl: newService.apiUrl,
      manualContent: { en: newService.contentEn }
    });

    setServices(localStore.getServices());
    setNewService({ 
      titleEn: '', 
      contentEn: '', 
      category: SERVICE_CATEGORIES[0], 
      kyc: [], 
      dataSource: 'manual', 
      apiUrl: '' 
    });
    toast({ title: "Service Added Successfully" });
  };

  const toggleKycStep = (step: string) => {
    setNewService(prev => {
      const isSelected = prev.kyc.includes(step);
      if (isSelected) {
        return { ...prev, kyc: prev.kyc.filter(s => s !== step) };
      } else {
        return { ...prev, kyc: [...prev.kyc, step] };
      }
    });
  };

  const handleAddCustomKyc = () => {
    const trimmed = customKycName.trim();
    if (!trimmed) return;
    
    // 1. Add to global learned list for persistence
    localStore.addKnownKycStep(trimmed);
    setKnownKycSteps(localStore.getKnownKycSteps());
    
    // 2. Select it for current service
    if (!newService.kyc.includes(trimmed)) {
      setNewService(prev => ({ ...prev, kyc: [...prev.kyc, trimmed] }));
    }
    
    setCustomKycName('');
    toast({ title: `"${trimmed}" added to default list` });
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

          <TabsContent value="faqs">
            <Card>
              <CardHeader>
                <CardTitle>Manage FAQs</CardTitle>
                <CardDescription>Associate questions with specific bank services for targeted customer information.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4 border p-6 rounded-lg bg-muted/20">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase text-muted-foreground">Associated Service</label>
                      <select 
                        className="w-full h-10 px-3 py-2 text-sm bg-background border rounded-md"
                        value={newFaq.serviceId} 
                        onChange={e => setNewFaq({ ...newFaq, serviceId: e.target.value })}
                      >
                        <option value="general">General / Global FAQ</option>
                        {infoServices.map(s => (
                          <option key={s.id} value={s.id}>{s.title.en}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase text-muted-foreground">Sort Order</label>
                      <Input type="number" placeholder="0" value={newFaq.order} onChange={e => setNewFaq({ ...newFaq, order: Number(e.target.value) })} />
                    </div>
                  </div>
                  
                  <Input placeholder="Enter the Question" value={newFaq.qEn} onChange={e => setNewFaq({ ...newFaq, qEn: e.target.value })} />
                  <Textarea placeholder="Enter the Answer" value={newFaq.aEn} onChange={e => setNewFaq({ ...newFaq, aEn: e.target.value })} />
                  
                  <Button onClick={handleAddFaq} className="w-full h-11"><Plus className="w-4 h-4 mr-2" /> Add FAQ to Registry</Button>
                </div>

                <div className="space-y-3">
                  {faqs.map(faq => {
                    const svc = services.find(s => s.id === faq.serviceId);
                    return (
                      <div key={faq.id} className="flex items-center justify-between p-4 border rounded-lg bg-background group hover:border-primary/50 transition-colors">
                        <div className="max-w-[85%] space-y-1">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-[9px]">Order {faq.order}</Badge>
                            <Badge variant="secondary" className="text-[9px] bg-primary/5 text-primary">
                              {svc ? svc.title.en : 'General FAQ'}
                            </Badge>
                          </div>
                          <p className="font-bold text-sm text-primary">{faq.question.en}</p>
                          <p className="text-xs text-muted-foreground line-clamp-2">{faq.answer.en}</p>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="opacity-0 group-hover:opacity-100 transition-opacity" 
                          onClick={() => { localStore.deleteFaq(faq.id); setFaqs(localStore.getFaqs()); }}
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="services">
            <Card>
              <CardHeader>
                <CardTitle>Banking Services Configuration</CardTitle>
                <CardDescription>Configure information resources or functional self-service tools.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 border p-6 rounded-lg bg-muted/20">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase text-muted-foreground">Category</label>
                      <select 
                        className="w-full h-10 px-3 py-2 text-sm bg-background border rounded-md"
                        value={newService.category} 
                        onChange={e => setNewService({...newService, category: e.target.value})}
                      >
                        {SERVICE_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                      </select>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase text-muted-foreground">Service Title</label>
                      <Input placeholder="e.g., Personal Loan, Fast Transfer" value={newService.titleEn} onChange={e => setNewService({...newService, titleEn: e.target.value})} />
                    </div>

                    {newService.category === 'Self Service' && (
                      <div className="space-y-2 pt-2">
                        <label className="text-xs font-bold flex items-center gap-2 text-muted-foreground uppercase"><LinkIcon className="w-3 h-3"/> API Endpoint (Optional)</label>
                        <Input placeholder="https://api.nibbank.com/v1/..." value={newService.apiUrl} onChange={e => setNewService({...newService, apiUrl: e.target.value})} />
                      </div>
                    )}
                  </div>
                  
                  <div className="space-y-4">
                    {newService.category === 'Self Service' ? (
                      <div className="space-y-4">
                        <label className="text-xs font-bold flex items-center gap-2 text-primary uppercase"><ShieldCheck className="w-4 h-4"/> Authentication Sequence</label>
                        <div className="grid grid-cols-1 gap-1.5 p-4 border rounded-md bg-background max-h-[300px] overflow-y-auto">
                          {allAvailableKyc.map(k => (
                            <div key={k} className="flex items-center justify-between border-b border-muted/30 last:border-0 py-2">
                              <div className="flex items-center space-x-2">
                                <Checkbox 
                                  id={`kyc-${k}`}
                                  checked={newService.kyc.includes(k)} 
                                  onCheckedChange={() => toggleKycStep(k)} 
                                />
                                <label htmlFor={`kyc-${k}`} className="text-xs font-medium capitalize cursor-pointer">{k}</label>
                              </div>
                              {newService.kyc.includes(k) && (
                                <Badge variant="secondary" className="text-[9px] bg-primary/10 text-primary border-primary/20">
                                  Step {newService.kyc.indexOf(k) + 1}
                                </Badge>
                              )}
                            </div>
                          ))}
                          <div className="flex gap-2 pt-3 mt-2 border-t">
                            <Input 
                              placeholder="New Custom Step..." 
                              value={customKycName} 
                              onChange={e => setCustomKycName(e.target.value)} 
                              className="h-8 text-xs" 
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleAddCustomKyc();
                                }
                              }}
                            />
                            <Button size="sm" variant="outline" onClick={handleAddCustomKyc} className="h-8 px-2">
                              <Plus className="w-3 h-3"/>
                            </Button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <label className="text-xs font-bold flex items-center gap-2 text-muted-foreground uppercase"><FileText className="w-3 h-3"/> Service Content</label>
                        <RichTextEditor 
                          value={newService.contentEn} 
                          onChange={val => setNewService({...newService, contentEn: val})} 
                          className="min-h-[200px]"
                        />
                      </div>
                    )}
                    <Button onClick={handleAddService} className="w-full h-11 font-bold shadow-sm"><Plus className="w-4 h-4 mr-2" /> Create Banking Service</Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {services.map(s => (
                    <Card key={s.id} className="relative group overflow-hidden hover:border-primary/50 transition-colors">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="absolute top-2 right-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity" 
                        onClick={() => { localStore.deleteService(s.id); setServices(localStore.getServices()); }}
                      >
                        <Trash2 className="w-3.5 h-3.5 text-destructive" />
                      </Button>
                      <CardHeader className="p-4 pb-2">
                        <Badge variant={s.category === 'Self Service' ? 'default' : 'secondary'} className="w-fit text-[9px] mb-1">
                          {s.category}
                        </Badge>
                        <CardTitle className="text-sm font-bold text-primary">{s.title.en}</CardTitle>
                      </CardHeader>
                      <CardContent className="p-4 pt-0">
                        {s.category === 'Self Service' ? (
                          <div className="mt-2 space-y-1.5">
                            <div className="flex flex-wrap gap-1">
                              {s.kycRequirements?.map((k: string, i: number) => (
                                <Badge key={k} variant="outline" className="text-[8px] bg-background">
                                  {i+1}. {k}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div className="text-[10px] text-muted-foreground line-clamp-3 mt-1 bg-muted/30 p-2 rounded" dangerouslySetInnerHTML={{ __html: s.manualContent?.en }} />
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="about">
            <Card>
              <CardHeader>
                <CardTitle>{t.aboutUs}</CardTitle>
                <CardDescription>Update the bank's general description.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea className="min-h-[250px] font-body leading-relaxed" placeholder={aboutUs?.content?.en} value={editingAbout.en} onChange={e => setEditingAbout({ en: e.target.value })} />
                <Button onClick={handleUpdateAbout} className="w-full h-11"><Save className="w-4 h-4 mr-2" /> Update Content</Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="rates">
            <Card>
              <CardHeader><CardTitle>{t.exchangeRate}</CardTitle></CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 border p-6 rounded-lg bg-muted/20 items-end">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-muted-foreground">Currency</label>
                    <select 
                      className="w-full h-10 px-3 py-2 text-sm bg-background border rounded-md"
                      onChange={e => setNewRate({ ...newRate, currency: e.target.value })} 
                      value={newRate.currency}
                    >
                      <option value="">Select</option>
                      {CURRENCIES.map(curr => <option key={curr} value={curr}>{curr}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-muted-foreground">Buy Rate</label>
                    <Input placeholder="0.0000" value={newRate.buy} onChange={e => setNewRate({ ...newRate, buy: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-muted-foreground">Sell Rate</label>
                    <Input placeholder="0.0000" value={newRate.sell} onChange={e => setNewRate({ ...newRate, sell: e.target.value })} />
                  </div>
                  <Button onClick={handleAddRate} className="h-10"><Plus className="w-4 h-4 mr-2" /> Add Rate</Button>
                </div>
                <Table>
                  <TableHeader><TableRow><TableHead>CURRENCY</TableHead><TableHead>BUY</TableHead><TableHead>SELL</TableHead><TableHead className="text-right">ACTIONS</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {rates.map(r => (
                      <TableRow key={r.id}>
                        <TableCell className="font-bold">{r.currency}</TableCell>
                        <TableCell className="text-green-600 font-mono font-medium">{r.buy}</TableCell>
                        <TableCell className="text-red-600 font-mono font-medium">{r.sell}</TableCell>
                        <TableCell className="text-right"><Button variant="ghost" size="icon" onClick={() => { localStore.deleteRate(r.id); setRates(localStore.getRates()); }}><Trash2 className="w-4 h-4 text-destructive" /></Button></TableCell>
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
                    {notifications.length === 0 ? (
                      <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">No reports received yet.</TableCell></TableRow>
                    ) : (
                      notifications.map(n => (
                        <TableRow key={n.id}>
                          <TableCell className="text-xs">{new Date(n.timestamp).toLocaleString()}</TableCell>
                          <TableCell><Badge variant="outline">{n.type}</Badge></TableCell>
                          <TableCell className="text-sm max-w-md truncate">{n.message}</TableCell>
                          <TableCell><Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-none">{n.status}</Badge></TableCell>
                        </TableRow>
                      ))
                    )}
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
