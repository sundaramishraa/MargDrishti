'use client';

import { useState, useEffect } from 'react';

export type LanguageCode = 'en' | 'hi' | 'pa' | 'ur';

export const DICTIONARY: Record<LanguageCode, Record<string, string>> = {
  en: {
    'nav.home': 'Home',
    'nav.report': 'Report Road Damage',
    'nav.track': 'Track Complaint',
    'nav.terms': 'Terms & Policies',
    'nav.contact': 'Contact Us',
    'app.title': 'MargDrishti',
    'app.tagline': 'Detect Today. Prevent Tomorrow.',
    'govt.india': 'Government of India',
    'govt.hindi': 'भारत सरकार',
    'inspector.console': 'Road Inspection Officer Console',
    'inspector.ingestion': 'Road Survey Ingestion & AI Defect Extraction',
    'inspector.desc': 'Upload road survey video streams, GPX telemetry tracks, or tabular GPS CSV logs to extract potholes, synchronize geographical and sensor data, and generate verified inspection reports.',
    'btn.save_submit': 'Save & Submit Inspection Report',
    'btn.pause': 'Pause Survey',
    'btn.resume': 'Resume Survey',
    'tab.vehicle': 'Survey Vehicle Module',
    'tab.ingestion': 'Video / GPX / CSV Ingestion',
    'tab.reports': 'My Inspection Reports',
    'tab.tickets': 'Survey Tickets',
    'tab.assignments': 'My Assigned Tickets',
    'tab.wards': 'Zonal Ward Creation',
    'tab.map': 'Route & Damage Map',
    'label.video_upload': '1. Road Survey Video Upload',
    'label.gpx_upload': '2. GPX Telemetry Track (Optional)',
    'label.csv_upload': '3. Tabular GPS & Sensor CSV (Optional)',
    'status.submitted': 'Submitted',
    'status.pending': 'Pending Verification',
    'status.assigned': 'Assigned to Authority',
    'status.in_progress': 'In Progress',
    'status.repaired': 'Repair Completed',
    'status.reinspection': 'Reinspection Required',
    'status.closed': 'Closed',
    'contrast.toggle': 'Contrast',
    'dark.toggle': 'Dark Mode',
    'light.toggle': 'Light Mode'
  },
  hi: {
    'nav.home': 'मुख्य पृष्ठ',
    'nav.report': 'सड़क क्षति रिपोर्ट',
    'nav.track': 'शिकायत स्थिति',
    'nav.terms': 'नियम व शर्तें',
    'nav.contact': 'संपर्क करें',
    'app.title': 'मार्गदृष्टि',
    'app.tagline': 'आज पहचानें। कल सुरक्षित बनाएं।',
    'govt.india': 'Government of India',
    'govt.hindi': 'भारत सरकार',
    'inspector.console': 'सड़क निरीक्षण अधिकारी कंसोल',
    'inspector.ingestion': 'सड़क सर्वेक्षण डेटा एवं एआई दोष निष्कर्षण',
    'inspector.desc': 'गड्ढों का पता लगाने, भौगोलिक व सेंसर डेटा समन्वय करने और सत्यापित निरीक्षण रिपोर्ट तैयार करने हेतु वीडियो स्ट्रीम, जीपीएक्स ट्रैक व सीएसवी लॉग अपलोड करें।',
    'btn.save_submit': 'निरीक्षण रिपोर्ट सहेजें और सबमिट करें',
    'btn.pause': 'सर्वेक्षण रोकें',
    'btn.resume': 'सर्वेक्षण फिर शुरू करें',
    'tab.vehicle': 'सर्वेक्षण वाहन मॉड्यूल',
    'tab.ingestion': 'वीडियो / GPX / CSV डेटा प्रविष्टि',
    'tab.reports': 'मेरी निरीक्षण रिपोर्टें',
    'tab.tickets': 'सर्वेक्षण टिकट',
    'tab.assignments': 'मेरी आवंटित शिकायतें',
    'tab.wards': 'वार्ड निर्माण व प्रबंधन',
    'tab.map': 'मार्ग व क्षति मानचित्र',
    'label.video_upload': '1. सड़क सर्वेक्षण वीडियो अपलोड',
    'label.gpx_upload': '2. GPX टेलीमेट्री ट्रैक (वैकल्पिक)',
    'label.csv_upload': '3. सारणीबद्ध GPS एवं सेंसर CSV (वैकल्पिक)',
    'status.submitted': 'सबमिट किया गया',
    'status.pending': 'सत्यापन लंबित',
    'status.assigned': 'प्राधिकरण को आवंटित',
    'status.in_progress': 'कार्य प्रगति पर',
    'status.repaired': 'मरम्मत पूर्ण',
    'status.reinspection': 'पुनः निरीक्षण आवश्यक',
    'status.closed': 'बंद',
    'contrast.toggle': 'कंट्रास्ट',
    'dark.toggle': 'डार्क मोड',
    'light.toggle': 'लाइट मोड'
  },
  pa: {
    'nav.home': 'ਮੁੱਖ ਪੰਨਾ',
    'nav.report': 'ਸੜਕ ਨੁਕਸਾਨ ਦੀ ਰਿਪੋਰਟ',
    'nav.track': 'ਸ਼ਿਕਾਇਤ ਦੀ ਸਥਿਤੀ',
    'nav.terms': 'ਨਿਯਮ ਅਤੇ ਸ਼ਰਤਾਂ',
    'nav.contact': 'ਸੰਪਰਕ ਕਰੋ',
    'app.title': 'ਮਾਰਗਦ੍ਰਿਸ਼ਟੀ',
    'app.tagline': 'ਅੱਜ ਪਛਾਣੋ। ਕੱਲ੍ਹ ਸੁਰੱਖਿਅਤ ਬਣਾਓ।',
    'govt.india': 'Government of India',
    'govt.hindi': 'ਭਾਰਤ ਸਰਕਾਰ',
    'inspector.console': 'ਸੜਕ ਨਿਰੀਖਣ ਅਧਿਕਾਰੀ ਕੰਸੋਲ',
    'inspector.ingestion': 'ਸੜਕ ਸਰਵੇਖਣ ਡੇਟਾ ਅਤੇ ਏਆਈ ਨੁਕਸ ਨਿਰੀਖਣ',
    'inspector.desc': 'ਖੱਡਿਆਂ ਦੀ ਪਛਾਣ ਕਰਨ, ਭੂਗੋਲਿਕ ਅਤੇ ਸੈਂਸਰ ਡੇਟਾ ਨੂੰ ਸਮਕਾਲੀ ਕਰਨ ਅਤੇ ਪ੍ਰਮਾਣਿਤ ਰਿਪੋਰਟਾਂ ਤਿਆਰ ਕਰਨ ਲਈ ਵੀਡੀਓ, GPX ਅਤੇ CSV ਅੱਪਲੋਡ ਕਰੋ।',
    'btn.save_submit': 'ਸਰਵੇਖਣ ਰਿਪੋਰਟ ਸੁਰੱਖਿਅਤ ਅਤੇ ਸਬਮਿਟ ਕਰੋ',
    'btn.pause': 'ਰੋਕੋ',
    'btn.resume': 'ਮੁੜ ਸ਼ੁਰੂ ਕਰੋ',
    'tab.vehicle': 'ਵਾਹਨ ਮਾਡਿਊਲ',
    'tab.ingestion': 'ਵੀਡੀਓ / GPX / CSV ਅੱਪਲੋਡ',
    'tab.reports': 'ਮੇਰੀਆਂ ਨਿਰੀਖਣ ਰਿਪੋਰਟਾਂ',
    'tab.tickets': 'ਟਿਕਟਾਂ',
    'tab.assignments': 'ਮੇਰੇ ਕੰਮ',
    'tab.wards': 'ਵਾਰਡ ਪ੍ਰਬੰਧਨ',
    'tab.map': 'ਨਕਸ਼ਾ',
    'label.video_upload': '1. ਸੜਕ ਸਰਵੇਖਣ ਵੀਡੀਓ ਅੱਪਲੋਡ',
    'label.gpx_upload': '2. GPX ਟਰੈਕ (ਵਿਕਲਪਿਕ)',
    'label.csv_upload': '3. CSV ਸੈਂਸਰ ਲੌਗ (ਵਿਕਲਪਿਕ)',
    'status.submitted': 'ਦਰਜ ਕੀਤਾ ਗਿਆ',
    'status.pending': 'ਪੜਤਾਲ ਅਧੀਨ',
    'status.assigned': 'ਅਥਾਰਟੀ ਨੂੰ ਸੌਂਪਿਆ',
    'status.in_progress': 'ਕੰਮ ਚੱਲ ਰਿਹਾ ਹੈ',
    'status.repaired': 'ਮੁਰੰਮਤ ਮੁਕੰਮਲ',
    'status.reinspection': 'ਮੁੜ ਜਾਂਚ ਲੋੜੀਂਦੀ',
    'status.closed': 'ਬੰਦ',
    'contrast.toggle': 'ਕੰਟ੍ਰਾਸਟ',
    'dark.toggle': 'ਡਾਰਕ ਮੋਡ',
    'light.toggle': 'ਲਾਈਟ ਮੋਡ'
  },
  ur: {
    'nav.home': 'مرکزی صفحہ',
    'nav.report': 'سڑک کے نقصان کی رپورٹ',
    'nav.track': 'شکایت کی حیثیت',
    'nav.terms': 'شرائط و ضوابط',
    'nav.contact': 'رابطہ کریں',
    'app.title': 'مارگ درشتی',
    'app.tagline': 'آج شناخت کریں۔ کل محفوظ بنائیں۔',
    'govt.india': 'Government of India',
    'govt.hindi': 'حکومت ہند',
    'inspector.console': 'روڈ انسپکشن آفیسر کنسول',
    'inspector.ingestion': 'روڈ سروے ڈیٹا اور اے آئی ڈٹیکشن',
    'inspector.desc': 'گڑھوں کا پتہ لگانے، جغرافیائی و سینسر ڈیٹا کو ہم آہنگ کرنے اور تصدیق شدہ رپورٹس تیار کرنے کے لیے ویڈیو، GPX اور CSV اپ لوڈ کریں۔',
    'btn.save_submit': 'رپورٹ محفوظ اور جمع کروائیں',
    'btn.pause': 'سروے روکیں',
    'btn.resume': 'سروے جاری رکھیں',
    'tab.vehicle': 'گاڑی کا ماڈیول',
    'tab.ingestion': 'ویڈیو / GPX / CSV ڈیٹا',
    'tab.reports': 'میری معائنہ رپورٹس',
    'tab.tickets': 'سروے ٹکٹ',
    'tab.assignments': 'میری تفویضات',
    'tab.wards': 'وارڈ کا انتظام',
    'tab.map': 'نقشہ',
    'label.video_upload': '1. روڈ سروے ویڈیو اپ لوڈ',
    'label.gpx_upload': '2. GPX ٹیلی میٹری ٹریک (اختیاری)',
    'label.csv_upload': '3. سینسر CSV لاگ (اختیاری)',
    'status.submitted': 'جمع کرایا گیا',
    'status.pending': 'زیر تصدیق',
    'status.assigned': 'اتھارٹی کو تفویض',
    'status.in_progress': 'کام جاری ہے',
    'status.repaired': 'مرمت مکمل',
    'status.reinspection': 'دوبارہ معائنہ درکار',
    'status.closed': 'بند',
    'contrast.toggle': 'کونٹراسٹ',
    'dark.toggle': 'ڈارک موڈ',
    'light.toggle': 'لائٹ موڈ'
  }
};

export function useI18n() {
  const [lang, setLang] = useState<LanguageCode>('en');

  useEffect(() => {
    const saved = (localStorage.getItem('md_lang') as LanguageCode) || 'en';
    if (DICTIONARY[saved]) {
      setLang(saved);
    }

    const handler = (e: CustomEvent<string>) => {
      const code = e.detail as LanguageCode;
      if (DICTIONARY[code]) {
        setLang(code);
      }
    };

    window.addEventListener('md-lang-change' as any, handler);
    return () => window.removeEventListener('md-lang-change' as any, handler);
  }, []);

  const t = (key: string): string => {
    return DICTIONARY[lang]?.[key] || DICTIONARY['en']?.[key] || key;
  };

  return { lang, t };
}
