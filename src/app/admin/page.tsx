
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
import { Loader2, Plus, Trash2, Save, MessageSquare, Info, RefreshCcw, Bell } from 'lucide-react';

export default function AdminPage() {
  const db = useFirestore();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('faqs');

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
    <div className="container mx-auto p-8 max-w-6xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-primary">Nib assistant Admin</h1>
          <p className="text-muted-foreground">Manage bot content and view user interactions.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild><a href="/">Back to Bot</a></Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 h-12">
          <TabsTrigger value="faqs" className="gap-2"><MessageSquare className="w-4 h-4" /> FAQs</TabsTrigger>
          <TabsTrigger value="about" className="gap-2"><Info className="w-4 h-4" /> About Us</TabsTrigger>
          <TabsTrigger value="rates" className="gap-2"><RefreshCcw className="w-4 h-4" /> Exchange Rates</TabsTrigger>
          <TabsTrigger value="notifications" className="gap-2"><Bell className="w-4 h-4" /> Notifications</TabsTrigger>
        </TabsList>

        <TabsContent value="faqs">
          <Card>
            <CardHeader>
              <CardTitle>Manage FAQs</CardTitle>
              <CardDescription>Add or remove frequently asked questions.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4 border p-4 rounded-lg bg-muted/20">
                <Input placeholder="Question (EN)" value={newFaq.qEn} onChange={e => setNewFaq({...newFaq, qEn: e.target.value})} />
                <Input placeholder="Question (AM)" value={newFaq.qAm} onChange={e => setNewFaq({...newFaq, qAm: e.target.value})} />
                <Textarea placeholder="Answer (EN)" value={newFaq.aEn} onChange={e => setNewFaq({...newFaq, aEn: e.target.value})} />
                <Textarea placeholder="Answer (AM)" value={newFaq.aAm} onChange={e => setNewFaq({...newFaq, aAm: e.target.value})} />
                <Input type="number" placeholder="Order" value={newFaq.order} onChange={e => setNewFaq({...newFaq, order: Number(e.target.value)})} />
                <Button onClick={handleAddFaq} className="gap-2"><Plus className="w-4 h-4" /> Add FAQ</Button>
              </div>

              <div className="space-y-2">
                {faqsLoading ? <Loader2 className="animate-spin" /> : faqs?.map(faq => (
                  <div key={faq.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/10">
                    <div>
                      <p className="font-semibold text-sm">{faq.question?.en}</p>
                      <p className="text-xs text-muted-foreground">{faq.answer?.en.substring(0, 100)}...</p>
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
              <CardTitle>Edit About Us</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-bold">English Content</label>
                <Textarea 
                  className="min-h-[200px]" 
                  defaultValue={aboutUs?.content?.en} 
                  onChange={e => setEditingAbout({...editingAbout, en: e.target.value})} 
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold">Amharic Content</label>
                <Textarea 
                  className="min-h-[200px]" 
                  defaultValue={aboutUs?.content?.am} 
                  onChange={e => setEditingAbout({...editingAbout, am: e.target.value})} 
                />
              </div>
              <Button onClick={handleUpdateAbout} className="gap-2"><Save className="w-4 h-4" /> Save Changes</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rates">
          <Card>
            <CardHeader>
              <CardTitle>Exchange Rates</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-4 gap-4 border p-4 rounded-lg bg-muted/20">
                <Input placeholder="Currency (e.g. USD)" value={newRate.currency} onChange={e => setNewRate({...newRate, currency: e.target.value})} />
                <Input placeholder="Buy Rate" value={newRate.buy} onChange={e => setNewRate({...newRate, buy: e.target.value})} />
                <Input placeholder="Sell Rate" value={newRate.sell} onChange={e => setNewRate({...newRate, sell: e.target.value})} />
                <Button onClick={handleAddRate} className="gap-2"><Plus className="w-4 h-4" /> Add Rate</Button>
              </div>

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Currency</TableHead>
                    <TableHead>Buy</TableHead>
                    <TableHead>Sell</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ratesLoading ? <Loader2 className="animate-spin" /> : rates?.map(rate => (
                    <TableRow key={rate.id}>
                      <TableCell className="font-bold">{rate.currency}</TableCell>
                      <TableCell className="text-green-600 font-mono">{rate.buy}</TableCell>
                      <TableCell className="text-red-600 font-mono">{rate.sell}</TableCell>
                      <TableCell>
                        <Button variant="ghost" size="icon" onClick={() => deleteDoc(doc(db!, 'exchangeRates', rate.id))}>
                          <Trash2 className="w-4 h-4" />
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
              <CardTitle>User Notifications</CardTitle>
              <CardDescription>Messages sent via "Notify Us" flow.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Message</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {notifLoading ? <Loader2 className="animate-spin" /> : notifications?.map(n => (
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
    </div>
  );
}
