
"use client";

import { useState } from 'react';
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
  ArrowLeft
} from 'lucide-react';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Language, UI_STRINGS } from '@/lib/i18n';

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
  
  const ratesQuery = collection(db!, 'exchangeRates');
  const { data: rates, loading: ratesLoading } = useCollection(ratesQuery);
  
  const notificationsQuery = query(collection(db!, 'notifications'), orderBy('timestamp', 'desc'));
  const { data: notifications, loading: notifLoading } = useCollection(notificationsQuery);

  // Form States
  const [newFaq, setNewFaq] = useState({ qEn: '', qAm: '', aEn: '', aAm: '', order: 0 });
  const [editingAbout, setEditingAbout] = useState({ en: '', am: '' });
  const [newRate, setNewRate] = useState({ currency: '', buy: '', sell: '' });

  const handleAddFaq = async () => {
    try {
      await addDoc(collection(db!, 'faqs'), {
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

  const handleDeleteFaq = async (id: string) => {
    await deleteDoc(doc(db!, 'faqs', id));
  };

  const handleUpdateAbout = async () => {
    try {
      await setDoc(doc(db!, 'config', 'aboutUs'), {
        content: { en: editingAbout.en, am: editingAbout.am }
      }, { merge: true });
      toast({ title: "About Us Updated" });
    } catch (e) {
      toast({ variant: "destructive", title: "Error updating" });
    }
  };

  const handleAddRate = async () => {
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

  return (
    <div className="min-h-screen bg-background">
      {/* Admin Header */}
      <header className="h-16 border-b bg-background/95 backdrop-blur sticky top-0 z-40 px-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm shadow-sm">
            N
          </div>
          <div>
            <h1 className="text-xl font-bold text-primary">{t.adminDashboard}</h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" asChild className="gap-2">
            <a href="/">
              <ArrowLeft className="w-4 h-4" />
              {t.chatbot}
            </a>
          </Button>

          <div className="w-px h-6 bg-border mx-2" />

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
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-foreground">{t.adminDashboard}</h2>
          <p className="text-muted-foreground">{t.manageBotContent}</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 h-12">
            <TabsTrigger value="faqs" className="gap-2"><MessageSquare className="w-4 h-4" /> {t.faqs}</TabsTrigger>
            <TabsTrigger value="about" className="gap-2"><Info className="w-4 h-4" /> {t.aboutUs}</TabsTrigger>
            <TabsTrigger value="rates" className="gap-2"><RefreshCcw className="w-4 h-4" /> {t.exchangeRate}</TabsTrigger>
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
                    <Input placeholder={`${t.question} (EN)`} value={newFaq.qEn} onChange={e => setNewFaq({...newFaq, qEn: e.target.value})} />
                    <Textarea placeholder={`${t.answer} (EN)`} value={newFaq.aEn} onChange={e => setNewFaq({...newFaq, aEn: e.target.value})} />
                  </div>
                  <div className="space-y-4">
                    <h3 className="font-bold text-sm text-primary underline">{t.amharic}</h3>
                    <Input placeholder={`${t.question} (AM)`} value={newFaq.qAm} onChange={e => setNewFaq({...newFaq, qAm: e.target.value})} />
                    <Textarea placeholder={`${t.answer} (AM)`} value={newFaq.aAm} onChange={e => setNewFaq({...newFaq, aAm: e.target.value})} />
                  </div>
                  <div className="md:col-span-2 flex gap-4 items-end">
                    <div className="flex-1 space-y-2">
                      <label className="text-xs font-bold">{t.order}</label>
                      <Input type="number" placeholder={t.order} value={newFaq.order} onChange={e => setNewFaq({...newFaq, order: Number(e.target.value)})} />
                    </div>
                    <Button onClick={handleAddFaq} className="gap-2 h-10 px-8"><Plus className="w-4 h-4" /> {t.add}</Button>
                  </div>
                </div>

                <div className="space-y-2">
                  {faqsLoading ? <Loader2 className="animate-spin mx-auto mt-4" /> : faqs?.map(faq => (
                    <div key={faq.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/10">
                      <div>
                        <p className="font-semibold text-sm">{faq.question?.[adminLanguage]}</p>
                        <p className="text-xs text-muted-foreground">{faq.answer?.[adminLanguage]?.substring(0, 100)}...</p>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => handleDeleteFaq(faq.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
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
                  <label className="text-sm font-bold flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-primary" />
                    {t.english} {t.content}
                  </label>
                  <Textarea 
                    className="min-h-[200px]" 
                    defaultValue={aboutUs?.content?.en} 
                    onChange={e => setEditingAbout({...editingAbout, en: e.target.value})} 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-primary" />
                    {t.amharic} {t.content}
                  </label>
                  <Textarea 
                    className="min-h-[200px]" 
                    defaultValue={aboutUs?.content?.am} 
                    onChange={e => setEditingAbout({...editingAbout, am: e.target.value})} 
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
                    <Input placeholder="e.g. USD" value={newRate.currency} onChange={e => setNewRate({...newRate, currency: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold">{t.buy}</label>
                    <Input placeholder="0.00" value={newRate.buy} onChange={e => setNewRate({...newRate, buy: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold">{t.sell}</label>
                    <Input placeholder="0.00" value={newRate.sell} onChange={e => setNewRate({...newRate, sell: e.target.value})} />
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
