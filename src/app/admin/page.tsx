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
  CheckCircle2,
  Clock,
  Eye,
  AlertTriangle,
  MessageCircleQuestion,
  CheckCircle,
  Mail,
  Database,
  Globe,
  Code
} from 'lucide-react';
import { Language, UI_STRINGS } from '@/lib/i18n';
import { Checkbox } from '@/components/ui/checkbox';
import { RichTextEditor } from '@/components/ui/rich-text-editor';
import { localStore } from '@/lib/localStore';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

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
  const [knownKycSteps, setKnownKycSteps] = useState<string[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [notifyConfig, setNotifyConfig] = useState<any>(null);
  const [rateConfig, setRateConfig] = useState<any>({ source: 'manual', mapping: { currencyKey: 'code', buyKey: 'buying', sellKey: 'selling' } });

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
    kycPrompts: {} as Record<string, string>,
    dataSource: 'manual' as const,
    apiUrl: ''
  });
  const [newReportType, setNewReportType] = useState('');
  const [apiPreview, setApiPreview] = useState<any>(null);

  // User FAQ Response State
  const [answeringQuestion, setAnsweringQuestion] = useState<any | null>(null);
  const [questionAnswer, setQuestionAnswer] = useState('');

  // Load Initial Data
  const loadData = () => {
    const faqsData = localStore.getFaqs();
    const aboutData = localStore.getAboutUs();
    const ratesData = localStore.getRates();
    const servicesData = localStore.getServices();
    const kycData = localStore.getKnownKycSteps();
    const notifsData = localStore.getNotifications();
    const configData = localStore.getNotifyConfig();
    const rateConfData = localStore.getRateConfig();

    setFaqs(faqsData);
    setAboutUs(aboutData);
    setRates(ratesData);
    setServices(servicesData);
    setKnownKycSteps(kycData);
    setNotifications(notifsData);
    setNotifyConfig(configData);
    setRateConfig(rateConfData);

    if (aboutData?.content?.en) {
      setEditingAbout({ en: aboutData.content.en });
    }
  };

  useEffect(() => {
    loadData();
    window.addEventListener('storage', loadData);
    return () => window.removeEventListener('storage', loadData);
  }, []);

  const infoServices = useMemo(() => 
    services.filter(s => s.category === 'Bank Service Info'), 
    [services]
  );

  const userQuestions = useMemo(() => 
    notifications.filter(n => n.type === 'User FAQ' && n.status !== 'resolved'),
    [notifications]
  );

  const allAvailableKyc = useMemo(() => {
    return Array.from(new Set([...DEFAULT_KYC, ...knownKycSteps])).filter(Boolean);
  }, [knownKycSteps]);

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
    localStore.setAboutUs(editingAbout.en);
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

  const handleSaveRateConfig = () => {
    localStore.setRateConfig(rateConfig);
    toast({ title: "Exchange Rate Configuration Saved" });
  };

  const handleFetchPreview = async () => {
    if (!rateConfig.apiUrl) {
      toast({ variant: "destructive", title: "API URL is required" });
      return;
    }
    toast({ title: "Fetching sample response..." });
    setTimeout(() => {
      const mk = rateConfig.mapping || { currencyKey: 'code', buyKey: 'buying', sellKey: 'selling' };
      setApiPreview([
        { [mk.currencyKey]: "USD", [mk.buyKey]: "115.4200", [mk.sellKey]: "117.7284", timestamp: new Date().toISOString() },
        { [mk.currencyKey]: "EUR", [mk.buyKey]: "121.3400", [mk.sellKey]: "123.7668", timestamp: new Date().toISOString() },
        { [mk.currencyKey]: "GBP", [mk.buyKey]: "145.2100", [mk.sellKey]: "148.1142", timestamp: new Date().toISOString() }
      ]);
    }, 1000);
  };

  const handleAddService = () => {
    if (!newService.titleEn) {
      toast({ variant: "destructive", title: "Title required" });
      return;
    }
    
    const cleanKyc = newService.category === 'Self Service' ? newService.kyc.filter(Boolean) : [];
    const cleanPrompts: Record<string, string> = {};
    cleanKyc.forEach(k => {
      if (newService.kycPrompts[k]) cleanPrompts[k] = newService.kycPrompts[k];
    });

    localStore.addService({
      title: { en: newService.titleEn },
      category: newService.category,
      kycRequirements: cleanKyc,
      kycPrompts: cleanPrompts,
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
      kycPrompts: {},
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

  const updateKycPrompt = (step: string, prompt: string) => {
    setNewService(prev => ({
      ...prev,
      kycPrompts: { ...prev.kycPrompts, [step]: prompt }
    }));
  };

  const handleAddCustomKyc = () => {
    const trimmed = customKycName.trim();
    if (!trimmed) return;
    localStore.addKnownKycStep(trimmed);
    setKnownKycSteps(localStore.getKnownKycSteps());
    if (!newService.kyc.includes(trimmed)) {
      setNewService(prev => ({ ...prev, kyc: [...prev.kyc, trimmed] }));
    }
    setCustomKycName('');
    toast({ title: `"${trimmed}" added to global registry` });
  };

  const handleUpdateNotifStatus = (id: string, status: string) => {
    localStore.updateNotificationStatus(id, status);
    setNotifications(localStore.getNotifications());
    toast({ title: "Status updated" });
  };

  const handleConvertToFaq = (question: any) => {
    setNewFaq({
      ...newFaq,
      qEn: question.message,
      aEn: questionAnswer
    });
    setAnsweringQuestion(null);
    setQuestionAnswer('');
    toast({ title: "Loaded into FAQ form. Please select a category and save." });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReplyOnly = (id: string) => {
    handleUpdateNotifStatus(id, 'resolved');
    setAnsweringQuestion(null);
    setQuestionAnswer('');
    toast({ title: "Marked as answered/resolved." });
  };

  const handleUpdateNotifyConfig = () => {
    localStore.setNotifyConfig(notifyConfig);
    toast({ title: "Notify Us Configuration Saved" });
  };

  const handleAddReportType = () => {
    if (!newReportType.trim()) return;
    setNotifyConfig({
      ...notifyConfig,
      reportTypes: [...(notifyConfig.reportTypes || []), newReportType.trim()]
    });
    setNewReportType('');
  };

  const handleRemoveReportType = (type: string) => {
    setNotifyConfig({
      ...notifyConfig,
      reportTypes: notifyConfig.reportTypes.filter((t: string) => t !== type)
    });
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
            <TabsTrigger value="services" className="gap-2"><Settings2 className="w-4 h-4" /> Services</TabsTrigger>
            <TabsTrigger value="notifs" className="gap-2"><Bell className="w-4 h-4" /> Notifications</TabsTrigger>
            <TabsTrigger value="rates" className="gap-2"><RefreshCcw className="w-4 h-4" /> {t.exchangeRate}</TabsTrigger>
            <TabsTrigger value="about" className="gap-2"><Info className="w-4 h-4" /> {t.aboutUs}</TabsTrigger>
          </TabsList>

          <TabsContent value="faqs">
            <div className="space-y-8">
              {/* FAQ Management Form */}
              <Card>
                <CardHeader>
                  <CardTitle>Manage FAQs</CardTitle>
                  <CardDescription>Associate questions with specific bank services or keep them general.</CardDescription>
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
                    
                    <Input placeholder="Enter the Question (English)" value={newFaq.qEn} onChange={e => setNewFaq({ ...newFaq, qEn: e.target.value })} />
                    <Textarea placeholder="Enter the Answer (English)" value={newFaq.aEn} onChange={e => setNewFaq({ ...newFaq, aEn: e.target.value })} />
                    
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

              {/* User Inquiries Section */}
              <Card className="border-accent/30 bg-accent/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><MessageCircleQuestion className="w-5 h-5 text-accent"/> {t.userQuestions}</CardTitle>
                  <CardDescription>Questions sent by users from the chatbot that need your response.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {userQuestions.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground text-sm italic">No pending user questions.</div>
                  ) : (
                    <div className="space-y-4">
                      {userQuestions.map(q => (
                        <Card key={q.id} className="bg-background">
                          <CardContent className="p-6 space-y-4">
                            <div className="flex items-start justify-between">
                              <div className="space-y-1 w-full">
                                <div className="flex items-center justify-between gap-2 mb-2">
                                  <div className="flex items-center gap-2">
                                    <Badge variant="outline" className="text-[9px]"><Clock className="w-2.5 h-2.5 mr-1"/> {new Date(q.timestamp).toLocaleDateString()}</Badge>
                                    <Badge className="text-[9px] bg-accent/10 text-accent uppercase">Pending Inquiry</Badge>
                                  </div>
                                  {q.email && (
                                    <Badge variant="outline" className="text-[9px] gap-1 px-2">
                                      <Mail className="w-2.5 h-2.5" /> {q.email}
                                    </Badge>
                                  )}
                                </div>
                                <p className="font-bold text-sm text-primary">" {q.message} "</p>
                              </div>
                            </div>

                            {answeringQuestion?.id === q.id ? (
                              <div className="space-y-3 pt-2 border-t">
                                <Textarea 
                                  placeholder="Type your response here..." 
                                  value={questionAnswer} 
                                  onChange={e => setQuestionAnswer(e.target.value)} 
                                  className="min-h-[100px] text-xs"
                                />
                                <div className="flex gap-2">
                                  <Button size="sm" className="flex-1 gap-2" onClick={() => handleConvertToFaq(q)}>
                                    <Plus className="w-3 h-3"/> {t.convertToFaq}
                                  </Button>
                                  <Button size="sm" variant="outline" className="flex-1 gap-2" onClick={() => handleReplyOnly(q.id)}>
                                    <CheckCircle className="w-3 h-3"/> {t.markAnswered}
                                  </Button>
                                  <Button size="sm" variant="ghost" onClick={() => setAnsweringQuestion(null)}>Cancel</Button>
                                </div>
                              </div>
                            ) : (
                              <div className="flex justify-end pt-2 border-t">
                                <Button size="sm" variant="outline" className="gap-2" onClick={() => setAnsweringQuestion(q)}>
                                  <MessageSquare className="w-3 h-3"/> Answer Question
                                </Button>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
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
                      <label className="text-xs font-bold uppercase text-muted-foreground">Service Title (English)</label>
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
                        <label className="text-xs font-bold flex items-center gap-2 text-primary uppercase"><ShieldCheck className="w-4 h-4"/> Authentication Sequence & Prompts</label>
                        <div className="space-y-4 p-4 border rounded-md bg-background">
                          <div className="grid grid-cols-2 gap-2 pb-4 border-b">
                            {allAvailableKyc.map(k => (
                              <div key={k} className="flex items-center space-x-2 p-2 border rounded-md hover:bg-muted/10 transition-colors">
                                <Checkbox 
                                  id={`kyc-select-${k}`}
                                  checked={newService.kyc.includes(k)} 
                                  onCheckedChange={() => toggleKycStep(k)} 
                                />
                                <label htmlFor={`kyc-select-${k}`} className="text-[10px] font-bold capitalize cursor-pointer">{k}</label>
                              </div>
                            ))}
                          </div>

                          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                            {newService.kyc.length === 0 && <p className="text-xs text-muted-foreground italic text-center py-4">Select steps above to configure prompts.</p>}
                            {newService.kyc.map((k, idx) => (
                              <div key={k} className="space-y-1.5 p-3 border rounded-md bg-muted/5">
                                <div className="flex items-center justify-between">
                                  <Badge variant="secondary" className="text-[9px] uppercase font-bold bg-primary/10 text-primary">Step {idx + 1}: {k}</Badge>
                                </div>
                                <Input 
                                  placeholder={`Custom Prompt for ${k} (Optional)`}
                                  value={newService.kycPrompts[k] || ''}
                                  onChange={e => updateKycPrompt(k, e.target.value)}
                                  className="h-8 text-xs bg-background"
                                />
                              </div>
                            ))}
                          </div>

                          <div className="flex gap-2 pt-3 mt-2 border-t">
                            <Input 
                              placeholder="New Custom Step Name..." 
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
                        <label className="text-xs font-bold flex items-center gap-2 text-muted-foreground uppercase"><FileText className="w-3 h-3"/> Service Content (English)</label>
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
                          <div className="mt-2 space-y-2">
                            <div className="flex flex-wrap gap-1">
                              {s.kycRequirements?.map((k: string, i: number) => (
                                <Badge key={k} variant="outline" className="text-[8px] bg-background px-1.5 py-0.5">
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

          <TabsContent value="notifs">
            <div className="space-y-8">
              <Card className="border-accent/30 bg-accent/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Settings2 className="w-5 h-5"/> Notify Us Configuration</CardTitle>
                  <CardDescription>Configure awareness content and report categories.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <label className="text-xs font-bold uppercase text-muted-foreground flex items-center gap-2">
                        <Eye className="w-3.5 h-3.5"/> Awareness Content (English)
                      </label>
                      <RichTextEditor 
                        value={notifyConfig?.awarenessContent?.en || ''}
                        onChange={(val) => setNotifyConfig({...notifyConfig, awarenessContent: { en: val }})}
                        className="min-h-[150px]"
                      />
                    </div>
                    <div className="space-y-4">
                      <label className="text-xs font-bold uppercase text-muted-foreground flex items-center gap-2">
                        <AlertTriangle className="w-3.5 h-3.5"/> Report Categories
                      </label>
                      <div className="p-4 border rounded-md bg-background space-y-4">
                        <div className="flex gap-2">
                          <Input 
                            placeholder="e.g. Fraud, Feedback..." 
                            value={newReportType} 
                            onChange={(e) => setNewReportType(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleAddReportType()}
                          />
                          <Button size="icon" onClick={handleAddReportType}><Plus className="w-4 h-4"/></Button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {notifyConfig?.reportTypes?.map((type: string) => (
                            <Badge key={type} className="gap-1 pl-3 pr-1 py-1">
                              {type}
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-4 w-4 hover:bg-transparent"
                                onClick={() => handleRemoveReportType(type)}
                              >
                                <Trash2 className="w-2.5 h-2.5" />
                              </Button>
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  <Button onClick={handleUpdateNotifyConfig} className="w-full h-11"><Save className="w-4 h-4 mr-2" /> Save Notify Configuration</Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Received Reports & Feedback</CardTitle>
                  <CardDescription>Review messages sent by customers.</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>DATE</TableHead>
                        <TableHead>TYPE</TableHead>
                        <TableHead>MESSAGE</TableHead>
                        <TableHead>STATUS</TableHead>
                        <TableHead className="text-right">ACTIONS</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {notifications.filter(n => n.type !== 'User FAQ' || n.status === 'resolved').map((n: any) => (
                        <TableRow key={n.id}>
                          <TableCell className="text-[10px] whitespace-nowrap">
                            {new Date(n.timestamp).toLocaleDateString()}<br/>
                            <span className="text-muted-foreground">{new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </TableCell>
                          <TableCell><Badge variant="outline" className="text-[10px]">{n.type}</Badge></TableCell>
                          <TableCell className="max-w-[300px] text-xs leading-relaxed">{n.message}</TableCell>
                          <TableCell>
                            <Badge variant={n.status === 'resolved' ? 'default' : n.status === 'read' ? 'secondary' : 'destructive'} className="text-[9px] uppercase font-bold">
                              {n.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right space-x-2">
                            <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => { localStore.deleteNotification(n.id); setNotifications(localStore.getNotifications()); }}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="about">
            <Card>
              <CardHeader>
                <CardTitle>{t.aboutUs}</CardTitle>
                <CardDescription>Update the bank's general informational content (English).</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea 
                  className="min-h-[300px] font-body text-sm leading-relaxed" 
                  placeholder="Enter detailed information about Nib International Bank..." 
                  value={editingAbout.en} 
                  onChange={e => setEditingAbout({ en: e.target.value })} 
                />
                <Button onClick={handleUpdateAbout} className="w-full h-11"><Save className="w-4 h-4 mr-2" /> Save About Us Content</Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="rates">
            <div className="space-y-6">
              {/* Configuration Source Toggle */}
              <Card className="border-accent/30 bg-accent/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Globe className="w-5 h-5"/> Rate Source Configuration</CardTitle>
                  <CardDescription>Toggle between manual entry and automated API synchronization.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center space-x-2">
                    <Label htmlFor="api-mode" className="font-bold text-sm">Manual Entry</Label>
                    <Switch 
                      id="api-mode" 
                      checked={rateConfig.source === 'api'} 
                      onCheckedChange={(checked) => setRateConfig({ ...rateConfig, source: checked ? 'api' : 'manual' })}
                    />
                    <Label htmlFor="api-mode" className="font-bold text-sm">Automated API</Label>
                  </div>

                  {rateConfig.source === 'api' && (
                    <div className="space-y-6 border-t pt-6">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase text-muted-foreground flex items-center gap-2">
                              <LinkIcon className="w-3 h-3"/> API Endpoint URL
                            </label>
                            <Input 
                              placeholder="https://api.finance.com/rates" 
                              value={rateConfig.apiUrl || ''} 
                              onChange={e => setRateConfig({ ...rateConfig, apiUrl: e.target.value })}
                            />
                          </div>

                          <div className="space-y-4 p-4 border rounded-md bg-background">
                            <label className="text-xs font-bold uppercase text-primary flex items-center gap-2">
                              <Code className="w-3.5 h-3.5"/> Field Mapping
                            </label>
                            <div className="grid grid-cols-1 gap-3">
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-muted-foreground">Currency Key</label>
                                <Input 
                                  placeholder="e.g., currency_code" 
                                  value={rateConfig.mapping?.currencyKey || ''} 
                                  onChange={e => setRateConfig({ ...rateConfig, mapping: { ...rateConfig.mapping, currencyKey: e.target.value }})}
                                  className="h-8 text-xs"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-muted-foreground">Buy Rate Key</label>
                                <Input 
                                  placeholder="e.g., rate_buy" 
                                  value={rateConfig.mapping?.buyKey || ''} 
                                  onChange={e => setRateConfig({ ...rateConfig, mapping: { ...rateConfig.mapping, buyKey: e.target.value }})}
                                  className="h-8 text-xs"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-muted-foreground">Sell Rate Key</label>
                                <Input 
                                  placeholder="e.g., rate_sell" 
                                  value={rateConfig.mapping?.sellKey || ''} 
                                  onChange={e => setRateConfig({ ...rateConfig, mapping: { ...rateConfig.mapping, sellKey: e.target.value }})}
                                  className="h-8 text-xs"
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-bold uppercase text-muted-foreground flex items-center gap-2">
                              <Database className="w-3.5 h-3.5"/> API Preview
                            </label>
                            <Button size="sm" variant="outline" onClick={handleFetchPreview} className="h-7 text-[10px]">
                              Fetch & Preview
                            </Button>
                          </div>
                          <div className="min-h-[200px] border rounded-md bg-black p-4 text-[10px] font-mono text-green-400 overflow-auto">
                            {apiPreview ? (
                              <pre>{JSON.stringify(apiPreview, null, 2)}</pre>
                            ) : (
                              <div className="flex h-full items-center justify-center text-muted-foreground italic">
                                Click 'Fetch & Preview' to see sample response...
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  <Button onClick={handleSaveRateConfig} className="w-full h-11"><Save className="w-4 h-4 mr-2" /> Save Exchange Configuration</Button>
                </CardContent>
              </Card>

              {rateConfig.source === 'manual' && (
                <Card>
                  <CardHeader><CardTitle>Manual Rate Entry</CardTitle></CardHeader>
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
              )}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}