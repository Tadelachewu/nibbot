type FAQ = { 
  id: string; 
  question: { en: string }; 
  answer: { en: string }; 
  order: number;
  serviceId?: string; 
};

type Rate = { id: string; currency: string; buy: string; sell: string; updatedAt: string };

type Service = { 
  id: string; 
  title: { en: string }; 
  category: string; 
  kycRequirements: string[]; 
  kycPrompts?: Record<string, string>;
  dataSource: 'manual' | 'api';
  apiUrl?: string;
  manualContent?: { en: string };
};

type Notification = { 
  id: string; 
  message: string; 
  type: string; 
  userId?: string;
  email?: string;
  timestamp: string; 
  status: 'new' | 'read' | 'resolved'; 
};

type NotifyConfig = {
  awarenessContent: { en: string };
  reportTypes: string[];
};

type RateConfig = {
  source: 'manual' | 'api';
  apiUrl?: string;
  mapping?: {
    rootPath?: string;
    currencyKey: string;
    buyKey: string;
    sellKey: string;
  };
};

const STORAGE_KEY = 'nib_assistant_local_storage_v1';

const getStore = () => {
  if (typeof window === 'undefined') return {};
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : {};
};

const saveStore = (data: any) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const localStore = {
  // FAQs
  getFaqs(serviceId?: string): FAQ[] {
    const data = getStore();
    let faqs = data.faqs || [];
    if (serviceId) {
      faqs = faqs.filter((f: FAQ) => f.serviceId === serviceId);
    }
    return faqs.sort((a: FAQ, b: FAQ) => (a.order || 0) - (b.order || 0));
  },
  addFaq(faq: Omit<FAQ, 'id'>) {
    const data = getStore();
    const newFaq = { ...faq, id: Math.random().toString(36).substr(2, 9) };
    data.faqs = [...(data.faqs || []), newFaq];
    saveStore(data);
    return newFaq;
  },
  deleteFaq(id: string) {
    const data = getStore();
    data.faqs = (data.faqs || []).filter((f: FAQ) => f.id !== id);
    saveStore(data);
  },

  // About Us
  getAboutUs() {
    return getStore().aboutUs || { content: { en: "Nib International Bank (NIB) was established on May 26, 1999. It is committed to providing efficient and customer-oriented banking services." } };
  },
  setAboutUs(contentEn: string) {
    const data = getStore();
    data.aboutUs = { content: { en: contentEn } };
    saveStore(data);
  },

  // Exchange Rates
  getRates(): Rate[] {
    return getStore().rates || [];
  },
  addRate(rate: Omit<Rate, 'id' | 'updatedAt'>) {
    const data = getStore();
    const newRate = { ...rate, id: Math.random().toString(36).substr(2, 9), updatedAt: new Date().toISOString() };
    data.rates = [...(data.rates || []), newRate];
    saveStore(data);
    return newRate;
  },
  deleteRate(id: string) {
    const data = getStore();
    data.rates = (data.rates || []).filter((r: Rate) => r.id !== id);
    saveStore(data);
  },

  // Rate Config
  getRateConfig(): RateConfig {
    const data = getStore();
    return data.rateConfig || { 
      source: 'api', 
      apiUrl: 'https://api.nibbank.com/v1/exchange-rates/test',
      mapping: {
        currencyKey: 'code',
        buyKey: 'buying',
        sellKey: 'selling'
      }
    };
  },
  setRateConfig(config: RateConfig) {
    const data = getStore();
    data.rateConfig = config;
    saveStore(data);
  },

  // Services
  getServices(): Service[] {
    const data = getStore();
    return data.services || [];
  },
  addService(service: Omit<Service, 'id'>) {
    const data = getStore();
    const newService = { ...service, id: Math.random().toString(36).substr(2, 9) };
    data.services = [...(data.services || []), newService];
    saveStore(data);
    return newService;
  },
  deleteService(id: string) {
    const data = getStore();
    data.services = (data.services || []).filter((s: Service) => s.id !== id);
    saveStore(data);
  },

  // Custom KYC Steps Registry
  getKnownKycSteps(): string[] {
    const data = getStore();
    return data.knownKycSteps || [];
  },
  addKnownKycStep(step: string) {
    const data = getStore();
    const current = data.knownKycSteps || [];
    if (!current.includes(step)) {
      data.knownKycSteps = [...current, step];
      saveStore(data);
    }
  },

  // Notifications
  getNotifications(): Notification[] {
    const data = getStore();
    return data.notifications || [];
  },
  addNotification(notif: Omit<Notification, 'id' | 'timestamp' | 'status'>) {
    const data = getStore();
    const newNotif = { 
      ...notif, 
      id: Math.random().toString(36).substr(2, 9), 
      timestamp: new Date().toISOString(),
      status: 'new'
    } as Notification;
    data.notifications = [newNotif, ...(data.notifications || [])];
    saveStore(data);
    return newNotif;
  },
  updateNotificationStatus(id: string, status: string) {
    const data = getStore();
    data.notifications = (data.notifications || []).map((n: Notification) => 
      n.id === id ? { ...n, status } : n
    );
    saveStore(data);
  },
  deleteNotification(id: string) {
    const data = getStore();
    data.notifications = (data.notifications || []).filter((n: Notification) => n.id !== id);
    saveStore(data);
  },

  // Notify Configuration
  getNotifyConfig(): NotifyConfig {
    const data = getStore();
    return data.notifyConfig || {
      awarenessContent: { en: "<p>We're here to help. Please describe your issue or feedback in detail. Our team typically reviews reports within 24 hours.</p>" },
      reportTypes: ["General Feedback", "Technical Issue", "Fraud Report", "Service Request"]
    };
  },
  setNotifyConfig(config: NotifyConfig) {
    const data = getStore();
    data.notifyConfig = config;
    saveStore(data);
  }
};