import type { LanguageCode } from './types';

export const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  en: 'English',
  hi: 'हिन्दी',
  hinglish: 'Hinglish',
};

export interface UIStrings {
  navAsk: string;
  navSeeds: string;
  navHistory: string;
  navAccount: string;
  signIn: string;
  newQuestion: string;
  heroTitle: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  freeNote: string;
  featurePhotoTitle: string;
  featurePhotoDesc: string;
  featureVoiceTitle: string;
  featureVoiceDesc: string;
  featureSeedTitle: string;
  featureSeedDesc: string;
  howToShareTitle: string;
  howToShareSteps: [string, string, string];
  languageLabel: string;
  quotaLabel: (used: number) => string;
  modeDoubt: string;
  modeSeed: string;
  askPlaceholder: string;
  seedPlaceholder: string;
  cameraBtn: string;
  galleryBtn: string;
  chromeLinkBtn: string;
  pasteHint: string;
  urlModalTitle: string;
  urlModalHint: string;
  urlPlaceholder: string;
  importBtn: string;
  cancelBtn: string;
  voiceBtn: string;
  voiceModalTitle: string;
  voiceTapToSpeak: string;
  voiceListening: string;
  voiceTapToStop: string;
  voiceTranscribing: string;
  voiceSending: string;
  voiceSpeaking: string;
  voiceDoneHint: string;
  voiceAutoSpeak: string;
  voiceClose: string;
  voiceErrorMic: string;
  askSubmit: string;
  asking: string;
  listenBtn: string;
  stopAudioBtn: string;
  loadingAudio: string;
  removePhoto: string;
  photoAttachedFrom: Record<'camera' | 'gallery' | 'share' | 'paste' | 'drop' | 'url', string>;
  sourcesHeading: string;
  emptyAskTitle: string;
  emptyAskSubtitle: string;
  quickPrompts: string[];
  seedsTitle: string;
  seedsSubtitle: string;
  checkPriceBtn: string;
  seedsCustomTitle: string;
  seedsCustomPlaceholder: string;
  seedsDisclaimer: string;
  seasonLabel: string;
  rateLabel: string;
  historyTitle: string;
  historySubtitle: string;
  historyEmpty: string;
  historyEmptyAction: string;
  deleteBtn: string;
  openInAsk: string;
  authWelcomeTitle: string;
  authWelcomeSub: string;
  authLoginTab: string;
  authRegisterTab: string;
  nameLabel: string;
  namePlaceholder: string;
  identifierLabel: string;
  identifierPlaceholder: string;
  passwordLabel: string;
  passwordPlaceholder: string;
  stateLabel: string;
  statePlaceholder: string;
  createAccountBtn: string;
  loginBtn: string;
  accountTitle: string;
  dailyUsageTitle: string;
  dailyUsageNote: string;
  saveChanges: string;
  savedMsg: string;
  signOutBtn: string;
  installAppBtn: string;
  iosInstallTitle: string;
  iosInstallStep1: string;
  iosInstallStep2: string;
  closeBtn: string;
  offlineBanner: string;
  sharedNoticeBanner: string;
  errorGeneric: string;
}

export const STRINGS: Record<LanguageCode, UIStrings> = {
  en: {
    navAsk: 'Ask AI',
    navSeeds: 'Seed Prices',
    navHistory: 'History',
    navAccount: 'Account',
    signIn: 'Sign In',
    newQuestion: 'New Question',
    heroTitle: 'Your everyday farming helper, by photo, voice, or chat',
    heroSubtitle:
      'Ask crop doubts, snap or share photos from Chrome and any app, check current Indian seed prices, and listen to answers in Hindi, English, or Hinglish.',
    heroPrimaryCta: 'Start Free',
    heroSecondaryCta: 'Browse Seed Guide',
    freeNote: 'Completely free · Unlimited questions · No payments',
    featurePhotoTitle: 'Snap or share from any app',
    featurePhotoDesc: 'Use your camera, upload from gallery, paste from Chrome, or share directly from WhatsApp.',
    featureVoiceTitle: 'Voice assistant built in',
    featureVoiceDesc: 'Speak your doubt hands-free in Hindi, English, or Hinglish and hear the answer read aloud.',
    featureSeedTitle: 'Live seed market value',
    featureSeedDesc: 'Look up approximate Indian prices per kg or packet with source links and buying checks.',
    howToShareTitle: 'Bring a photo straight from Chrome or any app',
    howToShareSteps: [
      'Long-press any crop or seed photo in Chrome, copy the image or copy its link, and paste it here.',
      'Or install Agri Future AI on your phone to share photos directly from Gallery or WhatsApp.',
      'You can also drag a photo straight into the question box on desktop.',
    ],
    languageLabel: 'Language',
    quotaLabel: (used) => `Unlimited free questions · ${used} asked today`,
    modeDoubt: 'Crop Doubt',
    modeSeed: 'Seed Price',
    askPlaceholder: 'Describe your crop problem, soil issue, or ask about a seed...',
    seedPlaceholder: 'Ask seed price, e.g., HD-2967 wheat seed or Pioneer mustard 45S46...',
    cameraBtn: 'Camera',
    galleryBtn: 'Gallery',
    chromeLinkBtn: 'From Link',
    pasteHint: 'Tip: Paste any image from Chrome (Ctrl+V / long-press Paste) or drop it here.',
    urlModalTitle: 'Import image from Chrome or web link',
    urlModalHint: 'Copy an image address in Chrome and paste it below. Only direct image links (JPG, PNG, WebP) work.',
    urlPlaceholder: 'https://example.com/crop-leaf.jpg',
    importBtn: 'Load Photo',
    cancelBtn: 'Cancel',
    voiceBtn: 'Voice',
    voiceModalTitle: 'Voice Assistant',
    voiceTapToSpeak: 'Tap the microphone and speak your farming doubt',
    voiceListening: 'Listening... tap stop when finished',
    voiceTapToStop: 'Stop & Ask',
    voiceTranscribing: 'Understanding your voice...',
    voiceSending: 'Preparing your answer...',
    voiceSpeaking: 'Speaking reply...',
    voiceDoneHint: 'Tap microphone to ask another question',
    voiceAutoSpeak: 'Speak answer aloud automatically',
    voiceClose: 'Done',
    voiceErrorMic: 'Microphone permission was blocked. Please allow mic access in your browser settings.',
    askSubmit: 'Ask Agri Future AI',
    asking: 'Checking...',
    listenBtn: 'Listen',
    stopAudioBtn: 'Stop Audio',
    loadingAudio: 'Preparing audio...',
    removePhoto: 'Remove',
    photoAttachedFrom: {
      camera: 'Captured from camera',
      gallery: 'Added from gallery',
      share: 'Shared from another app',
      paste: 'Pasted from clipboard',
      drop: 'Dropped from browser',
      url: 'Loaded from Chrome link',
    },
    sourcesHeading: 'Market & reference sources',
    emptyAskTitle: 'What would you like to check today?',
    emptyAskSubtitle: 'Type your doubt, attach a photo, or tap Voice to speak naturally.',
    quickPrompts: [
      'Yellow spots appeared on wheat leaves. What should I do?',
      'Best sowing time and seed rate for mustard per acre?',
      'How do I check if a seed packet is genuine before buying?',
    ],
    seedsTitle: 'Seed market value guide',
    seedsSubtitle: 'Pick any crop below to check approximate current Indian seed rates with live web sources.',
    checkPriceBtn: 'Check live price',
    seedsCustomTitle: 'Check another seed or brand',
    seedsCustomPlaceholder: 'Example: Pusa Basmati 1121 seed price per kg',
    seedsDisclaimer: 'Approximate market guidance only. Actual shop and mandi prices vary by district, subsidy, and seed brand.',
    seasonLabel: 'Season',
    rateLabel: 'Typical seed rate',
    historyTitle: 'Saved questions',
    historySubtitle: 'Review your past doubts, attached photos, and seed price checks.',
    historyEmpty: 'No questions saved yet.',
    historyEmptyAction: 'Ask your first question',
    deleteBtn: 'Delete',
    openInAsk: 'View Answer',
    authWelcomeTitle: 'Farmer Sign In',
    authWelcomeSub: 'Free account to save your questions and ask unlimited farming doubts. No payment required.',
    authLoginTab: 'Sign In',
    authRegisterTab: 'Create Account',
    nameLabel: 'Your Name',
    namePlaceholder: 'e.g., Ramesh Kumar',
    identifierLabel: 'Mobile Number or Email',
    identifierPlaceholder: 'e.g., 9876543210 or name@example.com',
    passwordLabel: 'Password',
    passwordPlaceholder: 'At least 6 characters',
    stateLabel: 'State (Optional)',
    statePlaceholder: 'Select your state',
    createAccountBtn: 'Create Free Account',
    loginBtn: 'Sign In',
    accountTitle: 'Farmer Account',
    dailyUsageTitle: 'Questions Asked Today',
    dailyUsageNote: 'Ask unlimited free questions by text, photo, voice, or live seed price check. No daily limits, payments, or plans.',
    saveChanges: 'Save Profile',
    savedMsg: 'Profile updated.',
    signOutBtn: 'Sign Out',
    installAppBtn: 'Install App',
    iosInstallTitle: 'Add Agri Future AI to iPhone',
    iosInstallStep1: '1. Tap the Share button in Safari.',
    iosInstallStep2: '2. Scroll down and tap Add to Home Screen.',
    closeBtn: 'Close',
    offlineBanner: 'You are offline — showing saved app screens only.',
    sharedNoticeBanner: 'To share photos straight from other apps, install Agri Future AI or paste the photo right into Ask AI.',
    errorGeneric: 'Something went wrong. Please try again.',
  },
  hi: {
    navAsk: 'पूछें',
    navSeeds: 'बीज भाव',
    navHistory: 'इतिहास',
    navAccount: 'खाता',
    signIn: 'लॉगिन करें',
    newQuestion: 'नया सवाल',
    heroTitle: 'फोटो, आवाज़ या लिखकर पूछें खेती के हर सवाल',
    heroSubtitle:
      'फसल की समस्या पूछें, Chrome या किसी भी ऐप से फोटो शेयर करें, ताज़ा बीज भाव जानें और हिन्दी, English या Hinglish में जवाब सुनें।',
    heroPrimaryCta: 'मुफ़्त शुरू करें',
    heroSecondaryCta: 'बीज जानकारी देखें',
    freeNote: 'पूरी तरह मुफ़्त · असीमित सवाल · कोई पेमेंट नहीं',
    featurePhotoTitle: 'किसी भी ऐप से फोटो भेजें',
    featurePhotoDesc: 'कैमरा से खींचें, गैलरी से चुनें, Chrome से पेस्ट करें या WhatsApp से सीधे शेयर करें।',
    featureVoiceTitle: 'बोलकर पूछने की सुविधा',
    featureVoiceDesc: 'हिन्दी, English या Hinglish में बोलकर सवाल पूछें और जवाब को आवाज़ में सुनें।',
    featureSeedTitle: 'बीज का ताज़ा बाजार भाव',
    featureSeedDesc: 'भारत में बीज के अनुमानित दाम प्रति किलो या पैकेट और सही जांच के तरीके जानें।',
    howToShareTitle: 'Chrome या किसी भी ऐप से फोटो कैसे भेजें',
    howToShareSteps: [
      'Chrome में किसी भी फसल या बीज की फोटो को दबाकर कॉपी करें और यहाँ पेस्ट करें।',
      'या Agri Future AI ऐप इंस्टॉल करके गैलरी या WhatsApp से सीधे शेयर करें।',
      'कंप्यूटर पर फोटो खींचकर सीधे सवाल बॉक्स में छोड़ सकते हैं।',
    ],
    languageLabel: 'भाषा',
    quotaLabel: (used) => `असीमित मुफ़्त सवाल · आज ${used} पूछे`,
    modeDoubt: 'फसल सवाल',
    modeSeed: 'बीज भाव',
    askPlaceholder: 'फसल की समस्या, मिट्टी, खाद या बीज के बारे में लिखें...',
    seedPlaceholder: 'बीज का नाम लिखें, जैसे HD-2967 गेहूँ या सरसों 45S46...',
    cameraBtn: 'कैमरा',
    galleryBtn: 'गैलरी',
    chromeLinkBtn: 'लिंक से',
    pasteHint: 'टिप: Chrome से कॉपी की हुई फोटो यहाँ पेस्ट करें या खींचकर छोड़ें।',
    urlModalTitle: 'Chrome या वेबसाइट लिंक से फोटो लाएं',
    urlModalHint: 'Chrome में फोटो का लिंक कॉपी करके नीचे पेस्ट करें (JPG, PNG या WebP)।',
    urlPlaceholder: 'https://example.com/fasal.jpg',
    importBtn: 'फोटो लोड करें',
    cancelBtn: 'रद्द करें',
    voiceBtn: 'आवाज़',
    voiceModalTitle: 'वॉइस असिस्टेंट',
    voiceTapToSpeak: 'माइक दबाएं और अपना खेती का सवाल बोलें',
    voiceListening: 'सुन रहे हैं... बोलने के बाद रोकें दबाएं',
    voiceTapToStop: 'रोकें और पूछें',
    voiceTranscribing: 'आपकी आवाज़ समझ रहे हैं...',
    voiceSending: 'जवाब तैयार हो रहा है...',
    voiceSpeaking: 'जवाब सुना रहे हैं...',
    voiceDoneHint: 'दूसरा सवाल पूछने के लिए माइक दबाएं',
    voiceAutoSpeak: 'जवाब अपने-आप बोलकर सुनाएं',
    voiceClose: 'बंद करें',
    voiceErrorMic: 'माइक्रोफोन की अनुमति नहीं मिली। कृपया ब्राउज़र सेटिंग्स में माइक चालू करें।',
    askSubmit: 'जवाब जानें',
    asking: 'जांच रहे हैं...',
    listenBtn: 'सुनें',
    stopAudioBtn: 'आवाज़ रोकें',
    loadingAudio: 'आवाज़ बन रही है...',
    removePhoto: 'हटाएं',
    photoAttachedFrom: {
      camera: 'कैमरा से ली गई',
      gallery: 'गैलरी से जोड़ी गई',
      share: 'दूसरे ऐप से शेयर की गई',
      paste: 'क्लिपबोर्ड से पेस्ट की गई',
      drop: 'ब्राउज़र से छोड़ी गई',
      url: 'Chrome लिंक से ली गई',
    },
    sourcesHeading: 'बाजार भाव और संदर्भ स्रोत',
    emptyAskTitle: 'आज क्या जानना चाहते हैं?',
    emptyAskSubtitle: 'अपना सवाल लिखें, फोटो लगाएं या आवाज़ दबाकर बोलें।',
    quickPrompts: [
      'गेहूँ की पत्तियों पर पीले धब्बे आ रहे हैं, क्या करें?',
      'एक एकड़ में सरसों की बुवाई का सही समय और बीज मात्रा क्या है?',
      'खरीदने से पहले असली बीज पैकेट की पहचान कैसे करें?',
    ],
    seedsTitle: 'बीज बाजार मूल्य जानकारी',
    seedsSubtitle: 'नीचे किसी भी फसल को चुनें और भारत में बीज का ताज़ा अनुमानित भाव जानें।',
    checkPriceBtn: 'ताज़ा भाव देखें',
    seedsCustomTitle: 'किसी और बीज या ब्रांड का भाव पूछें',
    seedsCustomPlaceholder: 'उदाहरण: पूसा बासमती 1121 बीज का दाम प्रति किलो',
    seedsDisclaimer: 'यह केवल अनुमानित जानकारी है। असली दाम जिले, सब्सिडी और ब्रांड के अनुसार बदल सकते हैं।',
    seasonLabel: 'सीजन',
    rateLabel: 'औसत बीज दर',
    historyTitle: 'सहेजे गए सवाल',
    historySubtitle: 'अपने पुराने सवाल, फोटो और बीज भाव यहाँ देखें।',
    historyEmpty: 'अभी कोई सवाल सहेजा नहीं गया है।',
    historyEmptyAction: 'पहला सवाल पूछें',
    deleteBtn: 'हटाएं',
    openInAsk: 'जवाब देखें',
    authWelcomeTitle: 'किसान लॉगिन',
    authWelcomeSub: 'अपने सवाल सहेजने और असीमित मुफ़्त सवाल पूछने के लिए लॉगिन करें। कोई शुल्क नहीं।',
    authLoginTab: 'लॉगिन',
    authRegisterTab: 'नया खाता',
    nameLabel: 'आपका नाम',
    namePlaceholder: 'जैसे रमेश कुमार',
    identifierLabel: 'मोबाइल नंबर या ईमेल',
    identifierPlaceholder: 'जैसे 9876543210 या email@example.com',
    passwordLabel: 'पासवर्ड',
    passwordPlaceholder: 'कम से कम 6 अक्षर',
    stateLabel: 'राज्य (वैकल्पिक)',
    statePlaceholder: 'अपना राज्य चुनें',
    createAccountBtn: 'मुफ़्त खाता बनाएं',
    loginBtn: 'लॉगिन करें',
    accountTitle: 'किसान खाता',
    dailyUsageTitle: 'आज पूछे गए सवाल',
    dailyUsageNote: 'लिखकर, फोटो, आवाज़ या बीज भाव — जितने चाहें उतने मुफ़्त सवाल पूछें। कोई रोज़ाना सीमा या शुल्क नहीं है।',
    saveChanges: 'सेव करें',
    savedMsg: 'जानकारी अपडेट हो गई।',
    signOutBtn: 'लॉग आउट',
    installAppBtn: 'ऐप इंस्टॉल करें',
    iosInstallTitle: 'iPhone में Agri Future AI जोड़ें',
    iosInstallStep1: '1. Safari में Share बटन दबाएं।',
    iosInstallStep2: '2. नीचे जाकर Add to Home Screen चुनें।',
    closeBtn: 'बंद करें',
    offlineBanner: 'आप ऑफलाइन हैं — केवल सहेजी गई स्क्रीन दिख रही है।',
    sharedNoticeBanner: 'दूसरे ऐप से सीधे फोटो शेयर करने के लिए Agri Future AI इंस्टॉल करें या फोटो को सीधे पेस्ट करें।',
    errorGeneric: 'कुछ गड़बड़ हुई। कृपया फिर कोशिश करें।',
  },
  hinglish: {
    navAsk: 'Poochhein',
    navSeeds: 'Seed Bhav',
    navHistory: 'History',
    navAccount: 'Account',
    signIn: 'Login Karein',
    newQuestion: 'Naya Sawal',
    heroTitle: 'Photo, awaaz ya likhkar poochhein kheti ke har sawal',
    heroSubtitle:
      'Fasal ka doubt poochhein, Chrome ya kisi bhi app se photo share karein, latest beej bhav jaanein aur Hindi, English ya Hinglish mein jawab sunein.',
    heroPrimaryCta: 'Free Shuru Karein',
    heroSecondaryCta: 'Seed Guide Dekhein',
    freeNote: 'Bilkul free · Unlimited sawal · Koi payment nahi',
    featurePhotoTitle: 'Kisi bhi app se photo bhejein',
    featurePhotoDesc: 'Camera se click karein, gallery se lein, Chrome se paste karein ya WhatsApp se share karein.',
    featureVoiceTitle: 'Bolkar poochhne ka voice assistant',
    featureVoiceDesc: 'Hindi, English ya Hinglish mein bolkar sawal poochhein aur jawab awaaz mein sunein.',
    featureSeedTitle: 'Beej ka live market bhav',
    featureSeedDesc: 'India mein seeds ka approx rate per kg ya packet aur buying check points jaanein.',
    howToShareTitle: 'Chrome ya kisi bhi app se photo kaise bhejein',
    howToShareSteps: [
      'Chrome mein kisi bhi fasal ya beej photo par long-press karke copy karein aur yahan paste karein.',
      'Ya phone mein Agri Future AI install karke Gallery ya WhatsApp se seedha share karein.',
      'Desktop par photo drag karke question box mein drop kar sakte hain.',
    ],
    languageLabel: 'Bhasha',
    quotaLabel: (used) => `Unlimited free sawal · Aaj ${used} pooche`,
    modeDoubt: 'Fasal Doubt',
    modeSeed: 'Seed Price',
    askPlaceholder: 'Fasal ki problem, mitti, khaad ya beej ke baare mein likhein...',
    seedPlaceholder: 'Seed ka naam likhein, jaise HD-2967 gehun ya sarson 45S46...',
    cameraBtn: 'Camera',
    galleryBtn: 'Gallery',
    chromeLinkBtn: 'Link se',
    pasteHint: 'Tip: Chrome se copy ki hui photo yahan paste karein ya drop karein.',
    urlModalTitle: 'Chrome ya web link se photo laayein',
    urlModalHint: 'Chrome mein image address copy karke neeche paste karein (JPG, PNG, WebP).',
    urlPlaceholder: 'https://example.com/fasal.jpg',
    importBtn: 'Photo Load Karein',
    cancelBtn: 'Cancel',
    voiceBtn: 'Awaaz',
    voiceModalTitle: 'Voice Assistant',
    voiceTapToSpeak: 'Mic dabayein aur apna kheti ka sawal bolein',
    voiceListening: 'Sun rahe hain... khatam hone par stop dabayein',
    voiceTapToStop: 'Stop & Poochhein',
    voiceTranscribing: 'Aapki awaaz samajh rahe hain...',
    voiceSending: 'Jawab taiyaar ho raha hai...',
    voiceSpeaking: 'Jawab suna rahe hain...',
    voiceDoneHint: 'Agla sawal poochhne ke liye mic dabayein',
    voiceAutoSpeak: 'Jawab apne-aap bolkar sunayein',
    voiceClose: 'Done',
    voiceErrorMic: 'Microphone permission block hai. Browser settings mein mic allow karein.',
    askSubmit: 'Jawab Jaanein',
    asking: 'Check kar rahe hain...',
    listenBtn: 'Sunein',
    stopAudioBtn: 'Awaaz Rokein',
    loadingAudio: 'Audio ban raha hai...',
    removePhoto: 'Hatayein',
    photoAttachedFrom: {
      camera: 'Camera se li gayi',
      gallery: 'Gallery se add ki gayi',
      share: 'Dusre app se share ki gayi',
      paste: 'Clipboard se paste ki gayi',
      drop: 'Browser se drop ki gayi',
      url: 'Chrome link se load hui',
    },
    sourcesHeading: 'Market & reference sources',
    emptyAskTitle: 'Aaj kya check karna chahte hain?',
    emptyAskSubtitle: 'Sawal likhein, photo lagayein ya Awaaz dabakar seedha bolein.',
    quickPrompts: [
      'Gehun ki pattiyon par peele dhabbe aa gaye hain, kya karein?',
      'Ek acre mein sarson buwai ka sahi samay aur seed rate kitna hai?',
      'Kharidne se pehle asli seed packet kaise pehchanein?',
    ],
    seedsTitle: 'Seed market value guide',
    seedsSubtitle: 'Neeche koi bhi fasal chunein aur India mein seed ka approx latest bhav jaanein.',
    checkPriceBtn: 'Live bhav dekhein',
    seedsCustomTitle: 'Kisi aur beej ya brand ka bhav poochhein',
    seedsCustomPlaceholder: 'Example: Pusa Basmati 1121 seed price per kg',
    seedsDisclaimer: 'Yeh sirf approx market guidance hai. Exact rate district, subsidy aur brand ke hisab se alag hota hai.',
    seasonLabel: 'Season',
    rateLabel: 'Seed rate',
    historyTitle: 'Saved sawal',
    historySubtitle: 'Apne purane doubts, photos aur seed bhav yahan dekhein.',
    historyEmpty: 'Abhi tak koi sawal save nahi hua hai.',
    historyEmptyAction: 'Pehla sawal poochhein',
    deleteBtn: 'Delete',
    openInAsk: 'Jawab Dekhein',
    authWelcomeTitle: 'Kisan Login',
    authWelcomeSub: 'Apne sawal save karne aur unlimited free sawal poochhne ke liye login karein. Koi payment nahi.',
    authLoginTab: 'Login',
    authRegisterTab: 'Naya Account',
    nameLabel: 'Aapka Naam',
    namePlaceholder: 'Jaise Ramesh Kumar',
    identifierLabel: 'Mobile Number ya Email',
    identifierPlaceholder: 'Jaise 9876543210 ya email@example.com',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Kam se kam 6 characters',
    stateLabel: 'State (Optional)',
    statePlaceholder: 'Apna state chunein',
    createAccountBtn: 'Free Account Banayein',
    loginBtn: 'Login Karein',
    accountTitle: 'Kisan Account',
    dailyUsageTitle: 'Aaj Pooche Gaye Sawal',
    dailyUsageNote: 'Text, photo, voice ya seed price — jitne chahein utne free sawal poochhein. Koi daily limit ya payment nahi hai.',
    saveChanges: 'Save Karein',
    savedMsg: 'Profile update ho gaya.',
    signOutBtn: 'Logout',
    installAppBtn: 'App Install Karein',
    iosInstallTitle: 'iPhone mein Agri Future AI add karein',
    iosInstallStep1: '1. Safari mein Share button dabayein.',
    iosInstallStep2: '2. Neeche jakar Add to Home Screen chunein.',
    closeBtn: 'Band Karein',
    offlineBanner: 'Aap offline hain — sirf saved screens dikh rahi hain.',
    sharedNoticeBanner: 'Dusre app se seedha photo share karne ke liye Agri Future AI install karein ya photo paste karein.',
    errorGeneric: 'Kuch gadbad hui. Please dobara try karein.',
  },
};
