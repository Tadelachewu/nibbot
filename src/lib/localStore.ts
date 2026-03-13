
type FAQ = { id: string; question: any; answer: any; order?: number };
type Rate = { id: string; currency: string; buy: string; sell: string };
type Service = { id: string; title: any; category?: string; kycRequirements?: string[]; manualContent?: any };

const STORAGE_KEY = 'nibbot_local_data_v1';

function read(): any {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch (e) {
        return {};
    }
}

function write(obj: any) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
    } catch (e) {
        // ignore
    }
}

export const localStore = {
    getAll() {
        return read();
    },
    getFaqs(): FAQ[] {
        return read().faqs || [];
    },
    addFaq(faq: Omit<FAQ, 'id'>) {
        const data = read();
        const id = (faq as any).id || 'local-faq-' + Date.now();
        data.faqs = data.faqs || [];
        data.faqs.push({ ...faq, id });
        write(data);
        return id;
    },
    deleteFaq(id: string) {
        const data = read();
        data.faqs = (data.faqs || []).filter((f: any) => f.id !== id);
        write(data);
    },
    getAbout() {
        return read().aboutUs || null;
    },
    setAbout(content: any) {
        const data = read();
        data.aboutUs = { content };
        write(data);
    },
    getRates(): Rate[] {
        return read().rates || [];
    },
    addRate(rate: Omit<Rate, 'id'>) {
        const data = read();
        const id = (rate as any).id || 'local-rate-' + Date.now();
        data.rates = data.rates || [];
        data.rates.push({ ...rate, id });
        write(data);
        return id;
    },
    deleteRate(id: string) {
        const data = read();
        data.rates = (data.rates || []).filter((r: any) => r.id !== id);
        write(data);
    },
    getServices(): Service[] {
        return read().services || [];
    },
    addService(s: Omit<Service, 'id'>) {
        const data = read();
        const id = (s as any).id || 'local-service-' + Date.now();
        data.services = data.services || [];
        data.services.push({ ...s, id });
        write(data);
        return id;
    },
    deleteService(id: string) {
        const data = read();
        data.services = (data.services || []).filter((s: any) => s.id !== id);
        write(data);
    },
    getRateConfig() {
        return read().rateConfig || null;
    },
    setRateConfig(cfg: any) {
        const data = read();
        data.rateConfig = cfg;
        write(data);
    },
    getNotifications() {
        return read().notifications || [];
    },
    addNotification(n: { message: string; type: string; serviceId?: string; timestamp?: string; status?: string }) {
        const data = read();
        data.notifications = data.notifications || [];
        const entry = { id: 'local-notif-' + Date.now(), ...n, timestamp: n.timestamp || new Date().toISOString() };
        data.notifications.unshift(entry);
        write(data);
        return entry.id;
    }
};

export default localStore;
