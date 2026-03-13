"use client";

import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  useCollection,
  useDoc,
  useFirestore
} from '@/firebase';
import {
  collection,
  doc,
  setDoc,
  addDoc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp
} from 'firebase/firestore';
import { localStore } from '@/lib/localStore';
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
  Loader2,
  Plus,
  Trash2,
  Save,
  MessageSquare,
  Info,
  RefreshCcw,
  Bell,
  Languages,
  Sun,
  Moon,
  ArrowLeft,
  Settings2,
  Database,
  Globe,
  LayoutDashboard,
  ShieldCheck,
  FileText,
  Link as LinkIcon,
  X
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Language, UI_STRINGS } from '@/lib/i18n';
import { Checkbox } from '@/components/ui/checkbox';

const CURRENCIES = ["USD", "EUR", "GBP", "AED", "SAR", "ETB", "KES", "DJF"];
const SERVICE_CATEGORIES = ["Bank Service Info", "Self Service"];
const DEFAULT_KYC = ["account", "phone", "pin", "otp", "document"];

export default function AdminPage() {
  const db = useFirestore();
  const { toast } = useToast();
  const { theme, setTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('faqs');
  const [adminLanguage, setAdminLanguage] = useState<Language>('en');

  const t = UI_STRINGS[adminLanguage];

  // Firestore Queries
  const faqsQuery = query(collection(db!, 'faqs'), orderBy('order', 'asc'));
  const { data: faqs, loading: faqsLoading } = useCollection(faqsQuery);

  const { data: aboutUs, loading: aboutLoading } = useDoc(doc(db!, 'config', 'aboutUs'));

  const ratesQuery = query(collection(db!, 'exchangeRates'), orderBy('currency', 'asc'));
  const { data: rates, loading: ratesLoading } = useCollection(ratesQuery);

  const { data: rateConfig } = useDoc(doc(db!, 'config', 'exchangeRate'));

  const notificationsQuery = query(collection(db!, 'notifications'), orderBy('timestamp', 'desc'));
  const { data: notifications, loading: notifLoading } = useCollection(notificationsQuery);

  const servicesQuery = query(collection(db!, 'services'), orderBy('category', 'asc'));
  const { data: services, loading: servicesLoading } = useCollection(servicesQuery);

  // Form States
  const [newFaq, setNewFaq] = useState({ qEn: '', qAm: '', aEn: '', aAm: '', order: 0 });
  const [editingAbout, setEditingAbout] = useState({ en: '', am: '' });
  const [newRate, setNewRate] = useState({ currency: '', buy: '', sell: '' });
  const [customKycName, setCustomKycName] = useState('');
  const [newService, setNewService] = useState({ 
    titleEn: '', 
    titleAm: '', 
    contentEn: '',
    contentAm: '',
    category: SERVICE_CATEGORIES[1], // Default to Self Service for testing
    kyc: [] as string[],
    dataSource: 'manual' as const,
    apiUrl: ''
  });

  const [rateSource, setRateSource] = useState<'manual' | 'api'>('manual');
  const [apiUrl, setApiUrl] = useState('');

  useEffect(() => {
    if (rateConfig) {
      setRateSource(rateConfig.source || 'manual');
      setApiUrl(rateConfig.apiUrl || '');
    }
  }, [rateConfig]);

  const handleAddFaq = async () => {
    if (!newFaq.qEn && !newFaq.qAm) {
      toast({ variant: "destructive", title: "Question required" });
      return;
    }
    try {
      const docRef = await addDoc(collection(db!, 'faqs'), {
        question: { en: newFaq.qEn, am: newFaq.qAm },
        answer: { en: newFaq.aEn, am: newFaq.aAm },
        order: Number(newFaq.order)
      });
      setNewFaq({ qEn: '', qAm: '', aEn: '', aAm: '', order: 0 });
      toast({ title: "FAQ Added" });
    } catch (e) {
      toast({ variant: "destructive", title: "Error adding FAQ" });
    }
  };

  const handleUpdateAbout = async () => {
    try {
      setDoc(doc(db!, 'config', 'aboutUs'), {
        content: { en: editingAbout.en || aboutUs?.content?.en || '', am: editingAbout.am || aboutUs?.content?.am || '' }
      }, { merge: true });
      toast({ title: "About Us Updated" });
    } catch (e) {
      toast({ variant: "destructive", title: "Error updating" });
    }
  };

  const handleAddRate = async () => {
    if (!newRate.currency || !newRate.buy || !newRate.sell) {
      toast({ variant: "destructive", title: "Please fill all fields" });
      return;
    }
    try {
      await addDoc(collection(db!, 'exchangeRates'), {
        ...newRate,
        updatedAt: serverTimestamp()
      });
      setNewRate({ currency: '', buy: '', sell: '' });
      toast({ title: "Rate Added" });
    } catch (e) {
      toast({ variant: "destructive", title: "Error adding rate" });
    }
  };

  const handleAddService = async () => {
    if (!newService.titleEn && !newService.titleAm) {
      toast({ variant: "destructive", title: "Title required" });
      return;
    }
    try {
      const isInfo = newService.category === 'Bank Service Info';
      await addDoc(collection(db!, 'services'), {
        title: { en: newService.titleEn, am: newService.titleAm },
        manualContent: { en: newService.contentEn, am: newService.contentAm },
        category: newService.category,
        kycRequirements: isInfo ? [] : newService.kyc,
        dataSource: newService.category === 'Self Service' && newService.apiUrl ? 'api' : 'manual',
        apiUrl: newService.apiUrl || ''
      });
      setNewService({ titleEn: '', titleAm: '', contentEn: '', contentAm: '', category: SERVICE_CATEGORIES[1], kyc: [], dataSource: 'manual', apiUrl: '' });
      toast({ title: "Service Added" });
    } catch (e) {
      toast({ variant: "destructive", title: "Error adding service" });
    }
  };

  const addCustomKyc = () => {
    if (!customKycName.trim()) return;
    if (newService.kyc.includes(customKycName.trim())) {
      toast({ variant: "destructive", title: "Step already exists" });
      return;
    }
    setNewService({ ...newService, kyc: [...newService.kyc, customKycName.trim()] });
    setCustomKycName('');
  };

  const removeKycStep = (step: string) => {
    setNewService({ ...newService, kyc: newService.kyc.filter(k => k !== step) });
  };

  const handleSeedDefaults = async () => {
    try {
      await setDoc(doc(db!, 'config', 'aboutUs'), {
        content: {
          en: "Nib International Bank (NIB) was established on May 26, 1999. It is committed to providing efficient and customer-oriented banking services.",
          am: "ኒብ ኢንተርናሽናል ባንክ (ኒብ) ግንቦት 18 ቀን 1991 ዓ.ም. ተመሠረተ። ባንኩ ዘመናዊ የባንክ አገልግሎቶችን ለደንበኞቹ በማቅረብ ላይ ይገኛል።"
        }
      });

      const defaultServices = [
        { 
          title: { en: "Branch Locator", am: "ቅርንጫፍ መፈለጊያ" }, 
          category: "Bank Service Info", 
          kycRequirements: [], 
          dataSource: "api",
          manualContent: { en: "Find our branches across the country.", am: "በሀገሪቱ ያሉ ቅርንጫፎቻችንን ያግኙ።" }
        },
        { 
          title: { en: "Balance Inquiry", am: "የሂሳብ መጠየቂያ" }, 
          category: "Self Service", 
          kycRequirements: ["account", "pin"], 
          dataSource: "api",
          apiUrl: "https://api.nibbank.com/v1/balance"
        }
      ];

      for (const s of defaultServices) {
        await addDoc(collection(db!, 'services'), s);
      }

      await setDoc(doc(db!, 'config', 'exchangeRate'), { source: 'manual', apiUrl: '' });
      toast({ title: "Defaults seeded!" });
    } catch (e) {
      toast({ variant: "destructive", title: "Error seeding" });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="h-16 border-b bg-background/95 backdrop-blur sticky top-0 z-40 px-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm shadow-sm">
            N
          </div>
          <h1 className="text-xl font-bold text-primary">{t.adminDashboard}</h1>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={handleSeedDefaults} className="gap-2">
            <Database className="w-4 h-4" />
            Seed Defaults
          </Button>

          <Button variant="ghost" size="sm" asChild className="gap-2">
            <a href="/">
              <ArrowLeft className="w-4 h-4" />
              {t.chatbot}
            </a>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2 h-9 border-accent/20">
                <Languages className="w-4 h-4 text-accent" />
                <span className="font-semibold">{adminLanguage === 'en' ? 'English' : 'አማርኛ'}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setAdminLanguage('en')}>English</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setAdminLanguage('am')}>አማርኛ</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9 border-accent/20"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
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
            <TabsTrigger value="notifications" className="gap-2"><Bell className="w-4 h-4" /> {t.notifyUs}</TabsTrigger>
          </TabsList>

          <TabsContent value="faqs">
            <Card>
              <CardHeader>
                <CardTitle>{t.faqs}</CardTitle>
                <CardDescription>{t.manageBotContent}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border p-6 rounded-lg bg-muted/20">
                  <div className="space-y-4">
                    <h3 className="font-bold text-sm text-primary underline">{t.english}</h3>
                    <Input placeholder={`${t.question} (EN)`} value={newFaq.qEn} onChange={e => setNewFaq({ ...newFaq, qEn: e.target.value })} />
                    <Textarea placeholder={`${t.answer} (EN)`} value={newFaq.aEn} onChange={e => setNewFaq({ ...newFaq, aEn: e.target.value })} />
                  </div>
                  <div className="space-y-4">
                    <h3 className="font-bold text-sm text-primary underline">{t.amharic}</h3>
                    <Input placeholder={`${t.question} (AM)`} value={newFaq.qAm} onChange={e => setNewFaq({ ...newFaq, qAm: e.target.value })} />
                    <Textarea placeholder={`${t.answer} (AM)`} value={newFaq.aAm} onChange={e => setNewFaq({ ...newFaq, aAm: e.target.value })} />
                  </div>
                  <div className="md:col-span-2 flex gap-4 items-end">
                    <div className="flex-1 space-y-2">
                      <label className="text-xs font-bold">{t.order}</label>
                      <Input type="number" placeholder={t.order} value={newFaq.order} onChange={e => setNewFaq({ ...newFaq, order: Number(e.target.value) })} />
                    </div>
                    <Button onClick={handleAddFaq} className="gap-2 h-10 px-8"><Plus className="w-4 h-4" /> {t.add}</Button>
                  </div>
                </div>

                <div className="space-y-2">
                  {faqsLoading ? <Loader2 className="animate-spin mx-auto mt-4" /> : faqs?.map(faq => (
                    <div key={faq.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/10">
                      <div>
                        <p className="font-semibold text-sm">{faq.question?.[adminLanguage] || faq.question?.['en']}</p>
                        <p className="text-xs text-muted-foreground">{faq.answer?.[adminLanguage]?.substring(0, 100) || faq.answer?.['en']?.substring(0, 100)}...</p>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => deleteDoc(doc(db!, 'faqs', faq.id))}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="services">
            <Card>
              <CardHeader>
                <CardTitle>Banking Services Configuration</CardTitle>
                <CardDescription>Configure menu items, their behaviors, and sequential security.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border p-6 rounded-lg bg-muted/20">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold">Category</label>
                      <Select 
                        value={newService.category} 
                        onValueChange={val => setNewService({...newService, category: val})}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select Category" />
                        </SelectTrigger>
                        <SelectContent>
                          {SERVICE_CATEGORIES.map(cat => (
                            <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Input placeholder="Service Title (EN)" value={newService.titleEn} onChange={e => setNewService({...newService, titleEn: e.target.value})} />
                    <Input placeholder="Service Title (AM)" value={newService.titleAm} onChange={e => setNewService({...newService, titleAm: e.target.value})} />
                    
                    {newService.category === 'Self Service' && (
                      <div className="space-y-2 pt-2 border-t">
                        <label className="text-xs font-bold flex items-center gap-2"><LinkIcon className="w-3 h-3"/> API Endpoint (Optional)</label>
                        <Input 
                          placeholder="https://api.nibbank.com/v1/..." 
                          value={newService.apiUrl} 
                          onChange={e => setNewService({...newService, apiUrl: e.target.value})} 
                        />
                      </div>
                    )}
                  </div>
                  
                  <div className="space-y-4">
                    {newService.category === 'Self Service' ? (
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-xs font-bold flex items-center gap-2 text-primary"><ShieldCheck className="w-4 h-4"/> Sequential Security Steps</label>
                          <p className="text-[10px] text-muted-foreground italic">Select defaults or add custom steps in the order you want the bot to ask.</p>
                          
                          <div className="grid grid-cols-1 gap-2 p-4 border rounded-md bg-background max-h-[250px] overflow-y-auto">
                            {/* Default Steps */}
                            <div className="space-y-2 mb-4">
                              <p className="text-[9px] font-bold text-muted-foreground uppercase">Default Prompts</p>
                              {DEFAULT_KYC.map(k => (
                                <div key={k} className="flex items-center justify-between border-b last:border-0 pb-1">
                                  <div className="flex items-center space-x-2">
                                    <Checkbox 
                                      id={`kyc-${k}`} 
                                      checked={newService.kyc.includes(k)}
                                      onCheckedChange={(checked) => {
                                        const next = checked 
                                          ? [...newService.kyc, k] 
                                          : newService.kyc.filter(x => x !== k);
                                        setNewService({...newService, kyc: next});
                                      }}
                                    />
                                    <label htmlFor={`kyc-${k}`} className="text-xs font-medium capitalize">{k}</label>
                                  </div>
                                  {newService.kyc.includes(k) && (
                                    <Badge variant="secondary" className="text-[9px] h-4">
                                      Step {newService.kyc.indexOf(k) + 1}
                                    </Badge>
                                  )}
                                </div>
                              ))}
                            </div>

                            {/* Custom Steps Manager */}
                            <div className="space-y-3 pt-3 border-t">
                              <p className="text-[9px] font-bold text-muted-foreground uppercase">Custom Prompts</p>
                              <div className="flex gap-2">
                                <Input 
                                  placeholder="Step Name (e.g. Employee ID)" 
                                  value={customKycName} 
                                  onChange={e => setCustomKycName(e.target.value)}
                                  className="h-8 text-xs"
                                />
                                <Button size="sm" onClick={addCustomKyc} className="h-8 px-3"><Plus className="w-3 h-3"/></Button>
                              </div>
                              
                              <div className="flex flex-wrap gap-2">
                                {newService.kyc.filter(k => !DEFAULT_KYC.includes(k)).map(custom => (
                                  <Badge key={custom} variant="outline" className="gap-1.5 h-6 px-2 bg-primary/5 border-primary/20">
                                    {custom}
                                    <X className="w-3 h-3 cursor-pointer hover:text-destructive" onClick={() => removeKycStep(custom)} />
                                    <span className="text-[8px] opacity-50 ml-1">#{newService.kyc.indexOf(custom) + 1}</span>
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <label className="text-xs font-bold flex items-center gap-2"><FileText className="w-3 h-3"/> Service Content (Optional)</label>
                        <div className="space-y-2">
                          <Textarea placeholder="Content (EN)" value={newService.contentEn} onChange={e => setNewService({...newService, contentEn: e.target.value})} className="h-24" />
                          <Textarea placeholder="Content (AM)" value={newService.contentAm} onChange={e => setNewService({...newService, contentAm: e.target.value})} className="h-24" />
                        </div>
                      </div>
                    )}
                    <Button onClick={handleAddService} className="w-full gap-2 h-11 mt-2 font-bold shadow-sm transition-all hover:translate-y-[-1px]">
                      <Plus className="w-4 h-4" /> 
                      {adminLanguage === 'en' ? 'Create Service' : 'አገልግሎት ፍጠር'}
                    </Button>
                  </div>
                </div>

                <div className="space-y-8">
                  {SERVICE_CATEGORIES.map(cat => (
                    <div key={cat} className="space-y-4">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="px-3 py-1 font-bold bg-primary/5 text-primary border-primary/20">{cat}</Badge>
                        <div className="h-px flex-1 bg-border" />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {services?.filter(s => s.category === cat).map(service => (
                          <div key={service.id} className="flex flex-col p-4 border rounded-xl hover:bg-muted/5 transition-all group relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button variant="ghost" size="icon" onClick={() => deleteDoc(doc(db!, 'services', service.id))} className="text-destructive hover:bg-destructive/10">
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                            <div className="flex items-center gap-2 mb-2">
                              <p className="font-bold text-sm text-primary">{service.title?.[adminLanguage] || service.title?.en}</p>
                            </div>
                            
                            {service.category === 'Self Service' ? (
                                <div className="space-y-2">
                                  <div className="flex gap-1 flex-wrap">
                                    {service.kycRequirements?.map((k: string, idx: number) => (
                                      <Badge key={k} variant="secondary" className="text-[8px] px-1.5 h-4 uppercase bg-accent/10 text-accent border-accent/20">
                                        {idx + 1}. {k}
                                      </Badge>
                                    ))}
                                    {(!service.kycRequirements || service.kycRequirements.length === 0) && (
                                      <span className="text-[10px] text-muted-foreground italic">No security required</span>
                                    )}
                                  </div>
                                  {service.apiUrl && (
                                    <div className="flex items-center gap-1.5 text-[9px] text-muted-foreground bg-muted/30 p-1.5 rounded border">
                                      <LinkIcon className="w-3 h-3"/>
                                      <span className="truncate">{service.apiUrl}</span>
                                    </div>
                                  )}
                                </div>
                            ) : (
                                <p className="text-[10px] text-muted-foreground line-clamp-3 bg-muted/10 p-2 rounded italic">
                                  {service.manualContent?.[adminLanguage] || service.manualContent?.en || "No direct content configured."}
                                </p>
                            )}
                          </div>
                        ))}
                        {services?.filter(s => s.category === cat).length === 0 && (
                          <div className="md:col-span-2 py-8 text-center border-2 border-dashed rounded-xl bg-muted/5 text-muted-foreground text-xs italic">
                            No services added in this category yet.
                          </div>
                        )}
                      </div>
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
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold">{t.english}</label>
                  <Textarea
                    className="min-h-[150px]"
                    placeholder={aboutUs?.content?.en || "English content..."}
                    onChange={e => setEditingAbout({ ...editingAbout, en: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold">{t.amharic}</label>
                  <Textarea
                    className="min-h-[150px]"
                    placeholder={aboutUs?.content?.am || "Amharic content..."}
                    onChange={e => setEditingAbout({ ...editingAbout, am: e.target.value })}
                  />
                </div>
                <Button onClick={handleUpdateAbout} className="gap-2 h-11 px-8"><Save className="w-4 h-4" /> {t.saveChanges}</Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="rates">
            <Card>
              <CardHeader>
                <CardTitle>{t.exchangeRate}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 border p-6 rounded-lg bg-muted/20 items-end">
                  <div className="space-y-2">
                    <label className="text-xs font-bold">{t.currency}</label>
                    <Select onValueChange={(val) => setNewRate({ ...newRate, currency: val })} value={newRate.currency}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select Currency" />
                      </SelectTrigger>
                      <SelectContent>
                        {CURRENCIES.map(curr => (
                          <SelectItem key={curr} value={curr}>{curr}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold">{t.buy}</label>
                    <Input placeholder="0.00" value={newRate.buy} onChange={e => setNewRate({ ...newRate, buy: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold">{t.sell}</label>
                    <Input placeholder="0.00" value={newRate.sell} onChange={e => setNewRate({ ...newRate, sell: e.target.value })} />
                  </div>
                  <Button onClick={handleAddRate} className="gap-2 h-10"><Plus className="w-4 h-4" /> {t.add}</Button>
                </div>

                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30">
                      <TableHead className="font-bold">{t.currency}</TableHead>
                      <TableHead className="font-bold">{t.buy}</TableHead>
                      <TableHead className="font-bold">{t.sell}</TableHead>
                      <TableHead className="font-bold">{t.actions}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {ratesLoading ? <TableRow><TableCell colSpan={4} className="text-center py-4"><Loader2 className="animate-spin inline" /></TableCell></TableRow> : rates?.map(rate => (
                      <TableRow key={rate.id}>
                        <TableCell className="font-bold">{rate.currency}</TableCell>
                        <TableCell className="text-green-600 font-mono font-bold">{rate.buy}</TableCell>
                        <TableCell className="text-red-600 font-mono font-bold">{rate.sell}</TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon" onClick={() => deleteDoc(doc(db!, 'exchangeRates', rate.id))}>
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications">
            <Card>
              <CardHeader>
                <CardTitle>{t.notifyUs}</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30">
                      <TableHead className="font-bold">{t.date}</TableHead>
                      <TableHead className="font-bold">{t.type}</TableHead>
                      <TableHead className="font-bold">{t.message}</TableHead>
                      <TableHead className="font-bold">{t.status}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {notifLoading ? <TableRow><TableCell colSpan={4} className="text-center py-4"><Loader2 className="animate-spin inline" /></TableCell></TableRow> : notifications?.map(n => (
                      <TableRow key={n.id}>
                        <TableCell className="text-xs">{n.timestamp?.toDate().toLocaleString()}</TableCell>
                        <TableCell><Badge variant="outline">{n.type}</Badge></TableCell>
                        <TableCell className="text-sm">{n.message}</TableCell>
                        <TableCell>
                          <Badge variant={n.status === 'new' ? 'default' : 'secondary'}>{n.status}</Badge>
                        </TableCell>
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
