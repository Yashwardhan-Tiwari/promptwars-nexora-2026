export const SUPPORTED_LANGUAGES = Object.freeze([
  { code: 'auto', label: 'Auto (Match Input)', nativeLabel: 'Auto-Detect' },
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिंदी' },
  { code: 'bn', label: 'Bengali', nativeLabel: 'বাংলা' },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు' },
  { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी' },
  { code: 'ur', label: 'Urdu', nativeLabel: 'اردو' },
  { code: 'ar', label: 'Arabic', nativeLabel: 'العربية' },
  { code: 'es', label: 'Spanish', nativeLabel: 'Español' },
  { code: 'fr', label: 'French', nativeLabel: 'Français' }
]);

const UI_TRANSLATIONS = {
  en: {
    subtitle: 'Emergency Triage & Dispatch Assistant • Powered by Google Gemini API',
    quickExit: 'Quick Exit (Esc)',
    silentSos: 'Silent SOS (No-Type)',
    quickSos: 'Quick SOS (2 sec)',
    commonEmergencies: 'Common Emergencies',
    whatIsEmergency: 'WHAT IS YOUR EMERGENCY?',
    analyzeBtn: 'Analyze & Get Verified Help',
    awaitingTriage:
      'Select an emergency or describe what is happening to generate AI triage, Dispatch Readiness tracking, Operator Teleprompter, and Responder Packets.',
    footerDisclaimer:
      'Disclaimer: LIFEBridge AI uses artificial intelligence for rapid triage and can occasionally make mistakes. We are not medical, legal, or emergency professionals—our platform helps connect you to verified human experts and official responders in time.'
  },
  hi: {
    subtitle: 'आपातकालीन ट्रायज और डिस्पैच सहायक • Powered by Google Gemini API',
    quickExit: 'त्वरित निकास (Esc)',
    silentSos: 'साइलेंट SOS (बिना टाइप)',
    quickSos: 'त्वरित SOS (2 sec)',
    commonEmergencies: 'सामान्य आपातकालीन स्थितियां',
    whatIsEmergency: 'आपकी आपातकालीन स्थिति क्या है?',
    analyzeBtn: 'विश्लेषण करें और सत्यापित सहायता पाएं',
    awaitingTriage:
      'AI ट्रायज, डिस्पैच तैयारी ट्रैकिंग, ऑपरेटर टेलीप्रॉम्पटर और रिस्पॉन्डर पैकेट बनाने के लिए कोई आपातकाल चुनें या लिखें।',
    footerDisclaimer:
      'अस्वीकरण: LIFEBridge AI त्वरित ट्रायज के लिए आर्टिफिशियल इंटेलिजेंस का उपयोग करता है और कभी-कभी गलतियाँ कर सकता है। हम चिकित्सा, कानूनी या आपातकालीन पेशेवर नहीं हैं—हमारा प्लेटफ़ॉर्म आपको समय पर सत्यापित मानव विशेषज्ञों और आधिकारिक उत्तरदाताओं से जोड़ने में मदद करता है।'
  },
  bn: {
    subtitle: 'জরুরি ট্রায়াজ ও ডিসপ্যাচ সহায়ক • Powered by Google Gemini API',
    quickExit: 'দ্রুত প্রস্থান (Esc)',
    silentSos: 'নীরব SOS (টাইপ ছাড়া)',
    quickSos: 'দ্রুত SOS (2 sec)',
    commonEmergencies: 'সাধারণ জরুরি অবস্থা',
    whatIsEmergency: 'আপনার জরুরি অবস্থা কী?',
    analyzeBtn: 'বিশ্লেষণ করুন ও যাচাইকৃত সহায়তা পান',
    awaitingTriage:
      'AI ট্রায়াজ এবং যাচাইকৃত হেল্পলাইন পেতে একটি জরুরি অবস্থা নির্বাচন করুন বা লিখুন।',
    footerDisclaimer:
      'দাবিত্যাগ: LIFEBridge AI দ্রুত ট্রায়াজের জন্য কৃত্রিম বুদ্ধিমত্তা ব্যবহার করে এবং মাঝে মাঝে ভুল করতে পারে। আমরা চিকিৎসা, আইনি বা জরুরি পেশাদার নই—আমাদের প্ল্যাটফর্ম আপনাকে সময়মতো যাচাইকৃত মানব বিশেষজ্ঞ এবং সরকারি পরিষেবার সাথে সংযুক্ত করতে সাহায্য করে।'
  },
  ta: {
    subtitle: 'அவசர உதவி மற்றும் ஒருங்கிணைப்பு • Powered by Google Gemini API',
    quickExit: 'விரைவு வெளியேற்றம் (Esc)',
    silentSos: 'அமைதி SOS (டைப் இல்லை)',
    quickSos: 'விரைவு SOS (2 sec)',
    commonEmergencies: 'பொதுவான அவசரநிலைகள்',
    whatIsEmergency: 'உங்கள் அவசரநிலை என்ன?',
    analyzeBtn: 'பகுப்பாய்வு செய்து உதவி பெறுக',
    awaitingTriage:
      'AI உதவி மற்றும் சரிபார்க்கப்பட்ட எண்களைப் பெற அவசரநிலையைத் தேர்ந்தெடுக்கவும்.',
    footerDisclaimer:
      'பொறுப்புத் துறப்பு: LIFEBridge AI விரைவான உதவிக்கு செயற்கை நுண்ணறிவைப் பயன்படுத்துகிறது மற்றும் சில சமயங்களில் தவறு செய்யலாம். நாங்கள் மருத்துவ, சட்ட அல்லது அவசரகால நிபுணர்கள் அல்ல—சரியான நேரத்தில் சரிபார்க்கப்பட்ட மனித நிபுணர்களுடன் உங்களை இணைக்க எங்கள் தளம் உதவுகிறது.'
  },
  es: {
    subtitle: 'Asistente de Triaje y Despacho de Emergencia • Powered by Google Gemini API',
    quickExit: 'Salida Rápida (Esc)',
    silentSos: 'SOS Silencioso (Sin Escribir)',
    quickSos: 'SOS Rápido (2 sec)',
    commonEmergencies: 'Emergencias Comunes',
    whatIsEmergency: '¿CUÁL ES SU EMERGENCIA?',
    analyzeBtn: 'Analizar y Obtener Ayuda Verificada',
    awaitingTriage:
      'Seleccione o describa una emergencia para generar el triaje de IA, el teleprompter y los paquetes de respuesta.',
    footerDisclaimer:
      'Aviso: LIFEBridge AI utiliza inteligencia artificial para triaje rápido y ocasionalmente puede cometer errores. No somos profesionales médicos, legales ni de emergencias; nuestra plataforma ayuda a conectarle a tiempo con expertos humanos verificados y servicios oficiales.'
  },
  fr: {
    subtitle: 'Assistant de Triage et de Répartition d’Urgence • Powered by Google Gemini API',
    quickExit: 'Sortie Rapide (Esc)',
    silentSos: 'SOS Silencieux (Sans Saisie)',
    quickSos: 'SOS Rapide (2 sec)',
    commonEmergencies: 'Urgences Courantes',
    whatIsEmergency: 'QUELLE EST VOTRE URGENCE ?',
    analyzeBtn: 'Analyser et Obtenir de l’Aide Vérifiée',
    awaitingTriage:
      'Sélectionnez ou décrivez une urgence pour générer le triage IA et les fiches d’intervention.',
    footerDisclaimer:
      'Avertissement : LIFEBridge AI utilise l’intelligence artificielle pour un triage rapide et peut occasionnellement commettre des erreurs. Nous ne sommes pas des professionnels médicaux, juridiques ou d’urgence : notre plateforme vous aide à contacter à temps des experts humains vérifiés et les secours officiels.'
  }
};

export function getUiStrings(langCode = 'en') {
  return UI_TRANSLATIONS[langCode] || UI_TRANSLATIONS.en;
}
