/**
 * @fileOverview Mock API service to simulate backend data retrieval for Nib Bank services.
 */

export interface ExchangeRate {
  currency: string;
  buy: string;
  sell: string;
}

export interface FAQ {
  question: { en: string; am: string };
  answer: { en: string; am: string };
}

export const MOCK_API = {
  getExchangeRates: async (): Promise<ExchangeRate[]> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));
    return [
      { currency: 'USD', buy: '115.4200', sell: '117.7284' },
      { currency: 'GBP', buy: '145.2100', sell: '148.1142' },
      { currency: 'EUR', buy: '121.3400', sell: '123.7668' },
      { currency: 'AED', buy: '31.4200', sell: '32.0484' },
      { currency: 'SAR', buy: '30.7600', sell: '31.3752' },
    ];
  },

  getFAQs: async (): Promise<FAQ[]> => {
    await new Promise(resolve => setTimeout(resolve, 600));
    return [
      {
        question: { en: "How do I open a new account?", am: "እንዴት አዲስ ሂሳብ መክፈት እችላለሁ?" },
        answer: { 
          en: "You can open a new account by visiting any of our branches with a valid ID and two passport-size photographs.",
          am: "የጸና መታወቂያ እና ሁለት የፓስፖርት መጠን ፎቶግራፎችን በመያዝ በማንኛውም ቅርንጫፎቻችን በመገኘት አዲስ ሂሳብ መክፈት ይችላሉ።" 
        }
      },
      {
        question: { en: "What are the working hours?", am: "የባንኩ የሥራ ሰዓት ስንት ነው?" },
        answer: { 
          en: "Our branches are open Monday to Friday from 8:00 AM to 5:00 PM, and Saturdays from 8:00 AM to 12:00 PM.",
          am: "ቅርንጫፎቻችን ከሰኞ እስከ አርብ ከጠዋቱ 2:00 እስከ ቀኑ 11:00 ሰዓት፣ ቅዳሜ ደግሞ ከጠዋቱ 2:00 እስከ ቀኑ 6:00 ሰዓት ክፍት ናቸው።" 
        }
      },
      {
        question: { en: "How can I get a loan?", am: "እንዴት ብድር ማግኘት እችላለሁ?" },
        answer: { 
          en: "Nib offers various loan products. Eligibility depends on your income, collateral, and business plan. Please consult our credit department.",
          am: "ኒብ የተለያዩ የብድር አይነቶችን ያቀርባል። ብድር ለማግኘት ገቢዎ፣ የዋስትና ሁኔታዎ እና የንግድ እቅድዎ ይገመገማል። እባክዎ የብድር ክፍላችንን ያማክሩ።" 
        }
      }
    ];
  },

  getAboutUs: async (lang: 'en' | 'am'): Promise<string> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    if (lang === 'am') {
      return "ኒብ ኢንተርናሽናል ባንክ (ኒብ) ግንቦት 18 ቀን 1991 ዓ.ም. በ760 ባለአክሲዮኖች እና በ27.6 ሚሊዮን ብር የተከፈለ ካፒታል ተመሠረተ። ባንኩ ዘመናዊ የባንክ አገልግሎቶችን ለደንበኞቹ በማቅረብ ላይ ይገኛል።";
    }
    return "Nib International Bank (NIB) was established on May 26, 1999, under the licensing and supervision of the National Bank of Ethiopia. It started operations with 760 shareholders and a paid-up capital of 27.6 million Birr. NIB is committed to providing efficient and customer-oriented banking services.";
  }
};
