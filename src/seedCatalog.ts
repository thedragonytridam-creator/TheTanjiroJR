import type { SeedCatalogItem } from './types';

export const SEED_CATALOG: SeedCatalogItem[] = [
  {
    id: 'wheat',
    category: 'cereal',
    name: { en: 'Wheat', hi: 'गेहूँ', hinglish: 'Gehun (Wheat)' },
    season: { en: 'Rabi · Oct–Dec', hi: 'रबी · अक्टूबर–दिसंबर', hinglish: 'Rabi · Oct–Dec' },
    seedRate: { en: '40–50 kg / acre', hi: '40–50 किग्रा / एकड़', hinglish: '40–50 kg / acre' },
    query: {
      en: 'Current market price of certified wheat seeds in India (HD-2967, DBW-187, PBW-343) per kg and 40kg bag',
      hi: 'भारत में प्रमाणित गेहूँ बीज (HD-2967, DBW-187) का ताज़ा बाजार भाव प्रति किलो और 40 किलो बोरी कितना है?',
      hinglish: 'India mein certified gehun beej (HD-2967, DBW-187) ka latest market price per kg aur 40kg bag kitna hai?',
    },
  },
  {
    id: 'paddy',
    category: 'cereal',
    name: { en: 'Paddy (Rice)', hi: 'धान', hinglish: 'Dhaan (Paddy)' },
    season: { en: 'Kharif · Jun–Jul', hi: 'खरीफ · जून–जुलाई', hinglish: 'Kharif · Jun–Jul' },
    seedRate: { en: '6–10 kg / acre', hi: '6–10 किग्रा / एकड़', hinglish: '6–10 kg / acre' },
    query: {
      en: 'Current market price of hybrid and basmati paddy seeds in India per kg',
      hi: 'भारत में हाइब्रिड और बासमती धान बीज का ताज़ा भाव प्रति किलो क्या है?',
      hinglish: 'India mein hybrid aur basmati dhaan beej ka latest price per kg kya hai?',
    },
  },
  {
    id: 'mustard',
    category: 'oilseed',
    name: { en: 'Mustard', hi: 'सरसों', hinglish: 'Sarson (Mustard)' },
    season: { en: 'Rabi · Sep–Nov', hi: 'रबी · सितंबर–नवंबर', hinglish: 'Rabi · Sep–Nov' },
    seedRate: { en: '1.5–2 kg / acre', hi: '1.5–2 किग्रा / एकड़', hinglish: '1.5–2 kg / acre' },
    query: {
      en: 'Current market price of hybrid mustard seeds in India (Pioneer 45S46, RH-749, Pusa Mustard) per kg packet',
      hi: 'भारत में हाइब्रिड सरसों बीज (45S46, RH-749) का ताज़ा भाव प्रति किलो पैकेट कितना है?',
      hinglish: 'India mein hybrid sarson beej (45S46, RH-749) ka aaj ka price per kg packet kitna hai?',
    },
  },
  {
    id: 'soybean',
    category: 'oilseed',
    name: { en: 'Soybean', hi: 'सोयाबीन', hinglish: 'Soybean' },
    season: { en: 'Kharif · Jun–Jul', hi: 'खरीफ · जून–जुलाई', hinglish: 'Kharif · Jun–Jul' },
    seedRate: { en: '25–30 kg / acre', hi: '25–30 किग्रा / एकड़', hinglish: '25–30 kg / acre' },
    query: {
      en: 'Current market price of certified soybean seeds in India (JS-335, JS-9560, NRC-138) per kg and 30kg bag',
      hi: 'भारत में प्रमाणित सोयाबीन बीज (JS-335, JS-9560) का ताज़ा भाव प्रति किलो और बोरी कितना है?',
      hinglish: 'India mein certified soybean beej (JS-335, JS-9560) ka current price per kg aur bag kya hai?',
    },
  },
  {
    id: 'cotton',
    category: 'cash',
    name: { en: 'Cotton', hi: 'कपास', hinglish: 'Kapas (Cotton)' },
    season: { en: 'Kharif · May–Jul', hi: 'खरीफ · मई–जुलाई', hinglish: 'Kharif · May–Jul' },
    seedRate: { en: '2 packets / acre', hi: '2 पैकेट / एकड़', hinglish: '2 packet / acre' },
    query: {
      en: 'Current government fixed MRP price of BG-II Bt cotton seed packet (450g/475g) in India',
      hi: 'भारत में BG-II बीटी कपास बीज पैकेट का सरकारी निर्धारित भाव क्या है?',
      hinglish: 'India mein BG-II Bt kapas beej packet ka fixed government price kya hai?',
    },
  },
  {
    id: 'chickpea',
    category: 'pulse',
    name: { en: 'Chickpea (Chana)', hi: 'चना', hinglish: 'Chana (Chickpea)' },
    season: { en: 'Rabi · Oct–Nov', hi: 'रबी · अक्टूबर–नवंबर', hinglish: 'Rabi · Oct–Nov' },
    seedRate: { en: '28–35 kg / acre', hi: '28–35 किग्रा / एकड़', hinglish: '28–35 kg / acre' },
    query: {
      en: 'Current market price of certified chana (chickpea) seeds in India (JG-11, Vishal, RVG-202) per kg',
      hi: 'भारत में चना बीज (JG-11, विशाल, RVG-202) का ताज़ा बाजार भाव प्रति किलो कितना है?',
      hinglish: 'India mein chana beej (JG-11, Vishal, RVG-202) ka latest market price per kg kitna hai?',
    },
  },
  {
    id: 'maize',
    category: 'cereal',
    name: { en: 'Maize (Corn)', hi: 'मक्का', hinglish: 'Makka (Maize)' },
    season: { en: 'Kharif & Rabi', hi: 'खरीफ व रबी', hinglish: 'Kharif & Rabi' },
    seedRate: { en: '7–8 kg / acre', hi: '7–8 किग्रा / एकड़', hinglish: '7–8 kg / acre' },
    query: {
      en: 'Current market price of hybrid maize seeds in India per kg packet',
      hi: 'भारत में हाइब्रिड मक्का बीज का ताज़ा भाव प्रति किलो पैकेट कितना है?',
      hinglish: 'India mein hybrid makka beej ka latest price per kg packet kitna hai?',
    },
  },
  {
    id: 'tomato',
    category: 'vegetable',
    name: { en: 'Tomato', hi: 'टमाटर', hinglish: 'Tamatar (Tomato)' },
    season: { en: 'Year-round', hi: 'वर्षभर (सीजन अनुसार)', hinglish: 'Saal bhar (season ke hisab)' },
    seedRate: { en: '60–100 g / acre', hi: '60–100 ग्राम / एकड़', hinglish: '60–100 g / acre' },
    query: {
      en: 'Current market price of hybrid tomato seeds (10g packet) in India',
      hi: 'भारत में हाइब्रिड टमाटर बीज (10 ग्राम पैकेट) का ताज़ा भाव क्या है?',
      hinglish: 'India mein hybrid tamatar beej (10g packet) ka price kitna hai?',
    },
  },
  {
    id: 'onion',
    category: 'vegetable',
    name: { en: 'Onion', hi: 'प्याज', hinglish: 'Pyaaz (Onion)' },
    season: { en: 'Kharif & Rabi', hi: 'खरीफ व रबी', hinglish: 'Kharif & Rabi' },
    seedRate: { en: '3–4 kg / acre', hi: '3–4 किग्रा / एकड़', hinglish: '3–4 kg / acre' },
    query: {
      en: 'Current market price of onion seeds (Nasik Red, Bhima Super, N-53) in India per kg and 500g',
      hi: 'भारत में प्याज बीज (नासिक रेड, भीमा सुपर, N-53) का ताज़ा भाव प्रति 500 ग्राम और किलो कितना है?',
      hinglish: 'India mein pyaaz beej (Nasik Red, Bhima Super, N-53) ka latest price 500g aur 1kg kitna hai?',
    },
  },
];

export const INDIAN_STATES = [
  'Andhra Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
  'Maharashtra', 'Odisha', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];
