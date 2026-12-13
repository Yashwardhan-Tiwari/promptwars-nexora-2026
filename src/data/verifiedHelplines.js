/**
 * Immutable, auditable registry of verified Indian official emergency helplines.
 * Deterministic safety firewall maps recommendations ONLY to entries in this registry.
 * Never fabricate or add unverified numbers.
 */

export const HELPLINE_REGISTRY_VERSION = 'lifebridge_verified_registry_v1';

const RAW_VERIFIED_HELPLINES = [
  {
    number: '112',
    nameEn: 'ERSS Unified National Emergency (Police, Fire, Medical, Disaster)',
    nameHi: 'ईआरएसएस एकीकृत राष्ट्रीय आपातकालीन सेवा (पुलिस, अग्निशमन, चिकित्सा, आपदा)',
    descriptionEn:
      'Single pan-India emergency response number integrating Police, Fire, Ambulance, and Disaster dispatch.',
    descriptionHi:
      'पुलिस, अग्निशमन, एम्बुलेंस और आपदा सहायता को जोड़ने वाला एकीकृत राष्ट्रीय आपातकालीन नंबर।',
    categories: [
      'all',
      'police',
      'fire',
      'medical',
      'flood_disaster',
      'women_safety',
      'child_protection',
      'accident',
      'missing_person'
    ],
    jurisdiction: 'All India (24x7 Integrated ERSS)',
    sourceUrl: 'https://ners.in',
    lastVerified: '2026-12-01',
    status: 'ACTIVE'
  },
  {
    number: '100',
    nameEn: 'Police Emergency Control Room',
    nameHi: 'पुलिस आपातकालीन नियंत्रण कक्ष',
    descriptionEn:
      'Direct police emergency dispatch for crime, law-and-order threats, and road emergencies.',
    descriptionHi:
      'अपराध, कानून-व्यवस्था और सड़क आपात स्थितियों के लिए सीधा पुलिस नियंत्रण कक्ष।',
    categories: ['police', 'public_safety', 'accident'],
    jurisdiction: 'All India',
    sourceUrl: 'https://mha.gov.in',
    lastVerified: '2026-12-01',
    status: 'ACTIVE'
  },
  {
    number: '101',
    nameEn: 'Fire & Rescue Services',
    nameHi: 'अग्निशमन एवं बचाव सेवाएं',
    descriptionEn:
      'Emergency fire brigade and structural/vehicle entrapment rescue operations.',
    descriptionHi:
      'आग लगने, इमारत या वाहन में फंसे लोगों को निकालने हेतु आपातकालीन बचाव सेवा।',
    categories: ['fire', 'entrapment', 'accident'],
    jurisdiction: 'All India',
    sourceUrl: 'https://mha.gov.in',
    lastVerified: '2026-12-01',
    status: 'ACTIVE'
  },
  {
    number: '108',
    nameEn: 'Emergency Medical & Disaster Ambulance',
    nameHi: 'आपातकालीन चिकित्सा एवं आपदा एम्बुलेंस',
    descriptionEn:
      '24x7 toll-free emergency ambulance for critical trauma, cardiac, medical, and disaster casualties.',
    descriptionHi:
      'गंभीर चोट, चिकित्सा आपातकाल और आपदा पीड़ितों के लिए 24x7 निःशुल्क एम्बुलेंस सेवा।',
    categories: ['medical', 'accident', 'flood_disaster'],
    jurisdiction: 'All India (State-integrated EMS)',
    sourceUrl: 'https://nhm.gov.in',
    lastVerified: '2026-12-01',
    status: 'ACTIVE'
  },
  {
    number: '102',
    nameEn: 'Maternal & Basic Ambulance Service',
    nameHi: 'मातृ एवं बुनियादी एम्बुलेंस सेवा',
    descriptionEn:
      'Free ambulance support primarily for pregnant women, infants, and basic hospital transport.',
    descriptionHi:
      'गर्भवती महिलाओं, नवजात शिशुओं और बुनियादी अस्पताल परिवहन के लिए निःशुल्क एम्बुलेंस।',
    categories: ['medical'],
    jurisdiction: 'All India (State-dependent)',
    sourceUrl: 'https://nhm.gov.in',
    lastVerified: '2026-12-01',
    status: 'ACTIVE'
  },
  {
    number: '1078',
    nameEn: 'NDMA National Disaster Management Helpline',
    nameHi: 'एनडीएमए राष्ट्रीय आपदा प्रबंधन हेल्पलाइन',
    descriptionEn:
      'National Disaster Management Authority helpline for floods, earthquakes, cyclones, and rescue coordination.',
    descriptionHi:
      'बाढ़, भूकंप, चक्रवात और आपदा बचाव समन्वय के लिए राष्ट्रीय आपदा प्रबंधन हेल्पलाइन।',
    categories: ['flood_disaster', 'earthquake', 'cyclone'],
    jurisdiction: 'All India (NDMA)',
    sourceUrl: 'https://ndma.gov.in',
    lastVerified: '2026-12-01',
    status: 'ACTIVE'
  },
  {
    number: '1070',
    nameEn: 'National / State Disaster Control Room',
    nameHi: 'राष्ट्रीय / राज्य आपदा नियंत्रण कक्ष',
    descriptionEn:
      'State and national relief control room for flood shelter, food/water scarcity, and disaster logistics.',
    descriptionHi:
      'बाढ़ राहत आश्रय, भोजन-पानी की कमी और आपदा राहत समन्वय के लिए राज्य/राष्ट्रीय नियंत्रण कक्ष।',
    categories: ['flood_disaster', 'food_shortage', 'shelter'],
    jurisdiction: 'State & National Disaster Operations',
    sourceUrl: 'https://ndmindia.mha.gov.in',
    lastVerified: '2026-12-01',
    status: 'ACTIVE'
  },
  {
    number: '1098',
    nameEn: 'Childline India (Integrated with ERSS 112)',
    nameHi: 'चाइल्डलाइन इंडिया (ईआरएसएस 112 से एकीकृत)',
    descriptionEn:
      '24x7 emergency outreach service for lost, stranded, injured, or distressed children.',
    descriptionHi:
      'खोए हुए, फंसे हुए, घायल या संकटग्रस्त बच्चों की सहायता के लिए 24x7 आपातकालीन सेवा।',
    categories: ['child_protection', 'missing_person'],
    jurisdiction: 'All India (Children in Distress)',
    sourceUrl: 'https://www.childlineindia.org',
    lastVerified: '2026-12-01',
    status: 'ACTIVE'
  },
  {
    number: '1091',
    nameEn: 'Women Helpline (Police)',
    nameHi: 'महिला हेल्पलाइन (पुलिस)',
    descriptionEn:
      'Dedicated police emergency helpline for women facing immediate safety threats or harassment.',
    descriptionHi:
      'तत्काल सुरक्षा खतरे या उत्पीड़न का सामना कर रही महिलाओं के लिए पुलिस हेल्पलाइन।',
    categories: ['women_safety'],
    jurisdiction: 'All India (State-routed)',
    sourceUrl: 'https://ncw.nic.in',
    lastVerified: '2026-12-01',
    status: 'ACTIVE'
  },
  {
    number: '181',
    nameEn: 'Women & Domestic Distress Helpline',
    nameHi: 'महिला एवं घरेलू संकट हेल्पलाइन',
    descriptionEn:
      '24x7 support, rescue referral, and shelter guidance for women in domestic or public distress.',
    descriptionHi:
      'संकट या घरेलू हिंसा से प्रभावित महिलाओं के लिए 24x7 सहायता और आश्रय मार्गदर्शन।',
    categories: ['women_safety', 'domestic_distress'],
    jurisdiction: 'All India (State-routed)',
    sourceUrl: 'https://wcd.nic.in',
    lastVerified: '2026-12-01',
    status: 'ACTIVE'
  },
  {
    number: '1930',
    nameEn: 'National Cyber Crime Helpline',
    nameHi: 'राष्ट्रीय साइबर अपराध हेल्पलाइन',
    descriptionEn:
      'Immediate reporting of financial cyber fraud and digital extortion to freeze fraudulent transfers.',
    descriptionHi:
      'वित्तीय साइबर धोखाधड़ी और डिजिटल अपराध की तत्काल रिपोर्टिंग के लिए राष्ट्रीय हेल्पलाइन।',
    categories: ['cyber_crime'],
    jurisdiction: 'All India (Financial/Cyber Fraud)',
    sourceUrl: 'https://cybercrime.gov.in',
    lastVerified: '2026-12-01',
    status: 'ACTIVE'
  }
];

export const VERIFIED_HELPLINES = Object.freeze(
  RAW_VERIFIED_HELPLINES.map((entry) =>
    Object.freeze({
      ...entry,
      categories: Object.freeze([...entry.categories])
    })
  )
);

export const VERIFIED_HELPLINE_MAP = Object.freeze(
  VERIFIED_HELPLINES.reduce((acc, entry) => {
    acc[entry.number] = entry;
    return acc;
  }, {})
);
