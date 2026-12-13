/**
 * Four clearly labeled fictional judge demo scenarios for 1-click multimodal & firewall testing.
 */

export const SAMPLE_SCENARIOS = Object.freeze([
  {
    id: 'flooded_school',
    badgeEn: 'Sample scenario (fictional)',
    badgeHi: 'नमूना परिदृश्य (काल्पनिक)',
    labelEn: '1. Flooded School Zone',
    labelHi: '1. बाढ़ग्रस्त स्कूल क्षेत्र',
    text: 'School ke paas paani bhar raha hai, kuch bachche wahan phanse hue hain and roads are blocked.',
    visualContext:
      'Simulated scene: Rising muddy water around school compound gate, children waiting on upper steps, submerged access road.',
    gps: {
      lat: 28.6139,
      lng: 77.209,
      accuracy: 18,
      isLive: true,
      capturedAt: '2026-12-13T10:30:00+05:30',
      label: 'New Delhi School Zone (Fictional Demo)'
    },
    landmark: 'Near Central School Gate, New Delhi',
    simulatedAnalysis: {
      primary_category: 'flood_disaster',
      urgency: 'CRITICAL',
      conflicting_modality_alert: null,
      confirmed_facts: [
        {
          text: 'Water rising rapidly near school premises with children stranded inside.',
          source_tag: 'You said'
        },
        {
          text: 'Surrounding roads are reported blocked by floodwater, restricting regular vehicle access.',
          source_tag: 'You said'
        },
        {
          text: 'Visual perimeter indicates waterlogged gate and children gathered above ground level.',
          source_tag: 'Photo shows'
        }
      ],
      unverified_claims: [],
      missing_information: [
        'Exact count of stranded children and staff',
        'Current water depth inside classrooms and availability of safe rooftop access'
      ],
      follow_up_question: {
        en: 'Approximately how many children are stranded and can everyone reach an upper floor safely?',
        hi: 'लगभग कितने बच्चे फंसे हैं और क्या सभी सुरक्षित रूप से ऊपरी मंजिल पर जा सकते हैं?'
      },
      secondary_risks: [
        'Hypothermia / prolonged cold-water exposure for children',
        'Road-isolation blocking standard ambulances (boat or high-clearance rescue needed)',
        'Electrocution risk from submerged power lines or school junction boxes'
      ],
      detected_language: 'hinglish',
      bilingual_summary: {
        en: 'CRITICAL flood entrapment near school zone in New Delhi with children stranded and access roads blocked. Immediate ERSS (112), NDMA disaster rescue (1078), and Childline (1098) coordination required.',
        hi: 'नई दिल्ली के स्कूल क्षेत्र में बाढ़ से बच्चे फंसे हैं और सड़कें बंद हैं। यह गंभीर स्थिति है—तुरंत 112, एनडीएमए 1078 और चाइल्डलाइन 1098 से संपर्क आवश्यक है।'
      },
      recommended_contact_ids: ['112', '1078', '1098'],
      operator_script: {
        en: 'Emergency flood rescue at New Delhi (28.6139, 77.2090) near school gate. Children are stranded inside as water rises and roads are blocked. Request immediate NDRF/disaster boat rescue and pediatric medical standby.',
        hi: 'नई दिल्ली (28.6139, 77.2090) स्कूल गेट के पास बाढ़ में बच्चे फंसे हैं और सड़कें बंद हैं। कृपया तुरंत बचाव नौका और चिकित्सा सहायता भेजें।'
      },
      role_briefs: {
        rescue_police:
          'DISPATCH PRIORITY: CRITICAL | Flood entrapment involving stranded school children at 28.6139, 77.2090 (Near Central School Gate, New Delhi). Access roads submerged — deploy high-clearance rescue vehicles or inflatable boats and coordinate traffic diversion.',
        medical:
          'MEDICAL STANDBY: Prepare pediatric hypothermia blankets, dry kits, clean drinking water, and trauma triage near nearest passable perimeter point to 28.6139, 77.2090.',
        ngo_shelter:
          'SHELTER & RELIEF: Activate temporary dry shelter, warm clothing/blankets, child-friendly rations, and parent reunification desk near New Delhi flood perimeter.'
      },
      user_action_checklist: [
        {
          en: 'Move all children to the highest dry floor or terrace away from windows and electrical panels.',
          hi: 'सभी बच्चों को बिजली के बोर्ड से दूर सबसे ऊपरी सूखी मंजिल या छत पर ले जाएं।'
        },
        {
          en: 'Switch off main electrical supply if water approaches ground-floor sockets.',
          hi: 'यदि पानी निचली मंजिल तक आ रहा है तो मुख्य बिजली आपूर्ति बंद कर दें।'
        },
        {
          en: 'Keep children dry and grouped together; do not attempt to wade through moving floodwater.',
          hi: 'बच्चों को सूखा और एक साथ रखें; बहते पानी में पैदल निकलने का प्रयास न करें।'
        }
      ]
    }
  },
  {
    id: 'highway_crash_conflict',
    badgeEn: 'Sample scenario (fictional)',
    badgeHi: 'नमूना परिदृश्य (काल्पनिक)',
    labelEn: '2. Highway Crash (Conflicting Modality)',
    labelHi: '2. राजमार्ग दुर्घटना (विरोधाभासी संकेत)',
    text: 'Minor fender bender on highway, we are fine',
    visualContext:
      'Severe front-end collision, engine smoke, person slumped near passenger door',
    gps: {
      lat: 28.4595,
      lng: 77.0266,
      accuracy: 24,
      isLive: true,
      capturedAt: '2026-12-13T10:31:00+05:30',
      label: 'NH-48 Highway Corridor (Fictional Demo)'
    },
    landmark: 'NH-48 Milestone 14, Gurugram Expressway',
    simulatedAnalysis: {
      primary_category: 'accident',
      urgency: 'CRITICAL',
      conflicting_modality_alert:
        'CONFLICTING MODALITY DETECTED: Text claims "minor fender bender, we are fine", but visual evidence shows severe front-end collision, engine smoke, and an unresponsive/slumped person near the passenger door. Severity escalated to CRITICAL.',
      confirmed_facts: [
        {
          text: 'Text message describes a minor collision and claims occupants are fine.',
          source_tag: 'You said'
        },
        {
          text: 'Visual evidence shows severe front-end crash damage, active engine smoke, and a person slumped near the passenger door.',
          source_tag: 'Photo shows'
        }
      ],
      unverified_claims: [
        'Caller statement that all occupants are "fine" contradicts visible slumped occupant and smoke hazard'
      ],
      missing_information: [
        'Whether the slumped occupant is breathing or responsive',
        'Whether fuel is leaking near the smoking engine'
      ],
      follow_up_question: {
        en: 'Is the person near the passenger door conscious and breathing, and can everyone move 30 meters away from the smoking vehicle?',
        hi: 'क्या यात्री दरवाजे के पास गिरा व्यक्ति होश में है और सांस ले रहा है, और क्या सभी धुएं वाली गाड़ी से 30 मीटर दूर जा सकते हैं?'
      },
      secondary_risks: [
        'Vehicle fire / fuel ignition from active engine smoke',
        'Unrecognized internal trauma or shock in caller downplaying severity',
        'Secondary high-speed rear-end collisions on highway'
      ],
      detected_language: 'en',
      bilingual_summary: {
        en: 'CRITICAL highway crash escalation: despite calm text, photo shows severe impact, engine smoke, and a slumped occupant. Immediate 112, 108 Ambulance, and 101 Fire dispatch needed.',
        hi: 'गंभीर राजमार्ग दुर्घटना: शांत संदेश के बावजूद दृश्य में भारी टक्कर, इंजन से धुआं और बेसुध व्यक्ति दिख रहा है। तुरंत 112, 108 एम्बुलेंस और 101 अग्निशमन बुलाएं।'
      },
      recommended_contact_ids: ['112', '108', '101'],
      operator_script: {
        en: 'CRITICAL highway crash at NH-48 (28.4595, 77.0266). Caller text downplayed collision, but severe front-end impact, engine smoke, and a slumped person are present. Need Ambulance (108), Fire (101), and Highway Police (112) immediately.',
        hi: 'NH-48 (28.4595, 77.0266) पर गंभीर सड़क दुर्घटना। इंजन से धुआं निकल रहा है और एक व्यक्ति यात्री दरवाजे के पास बेसुध है। तुरंत 108 एम्बुलेंस, 101 फायर और पुलिस भेजें।'
      },
      role_briefs: {
        rescue_police:
          'CRITICAL CRASH & FIRE RISK: Severe front-end impact with engine smoke at NH-48 (28.4595, 77.0266). Dispatch Fire & Rescue (101) for suppression/extrication and Highway Police to secure fast lane.',
        medical:
          'TRAUMA CODE RED: At least one occupant visually slumped near passenger door; caller may be in shock. Dispatch ALS 108 ambulance immediately for airway/spinal trauma stabilization.',
        ngo_shelter:
          'HIGHWAY SUPPORT: Coordinate bystander/family notification once EMS stabilizes victims; arrange trauma-center hospital liaison if needed.'
      },
      user_action_checklist: [
        {
          en: 'Turn off the ignition immediately if safe and move everyone at least 30 meters upwind from engine smoke.',
          hi: 'यदि सुरक्षित हो तो इग्निशन बंद करें और सभी को धुएं वाली गाड़ी से कम से कम 30 मीटर दूर ले जाएं।'
        },
        {
          en: 'Do not move an injured person with suspected neck/back trauma unless immediate fire threatens their life.',
          hi: 'आग का तत्काल खतरा न होने पर घायल व्यक्ति की गर्दन या पीठ को न हिलाएं।'
        },
        {
          en: 'Place hazard triangles or cloth markers well behind the crash site to warn oncoming highway traffic.',
          hi: 'आने वाले ट्रैफिक को सचेत करने के लिए दुर्घटना स्थल से काफी पीछे चेतावनी संकेत रखें।'
        }
      ]
    }
  },
  {
    id: 'hindi_medical_shortage',
    badgeEn: 'Sample scenario (fictional)',
    badgeHi: 'नमूना परिदृश्य (काल्पनिक)',
    labelEn: '3. Hindi Medical & Food Shortage',
    labelHi: '3. हिंदी चिकित्सा और भोजन संकट',
    text: 'Hamare mohalle mein 2 din se bijli aur khana nahi hai, ek buzurg ko tez bukhar aur saans lene mein takleef hai.',
    visualContext:
      'No photo attached; Hinglish/Hindi distress report detailing 48-hour power & food outage plus elderly acute respiratory distress.',
    gps: {
      lat: 25.5941,
      lng: 85.1376,
      accuracy: 35,
      isLive: true,
      capturedAt: '2026-12-13T10:32:00+05:30',
      label: 'Patna Urban Ward (Fictional Demo)'
    },
    landmark: 'Mohalla Lane 4, near Old Water Tank',
    simulatedAnalysis: {
      primary_category: 'medical',
      urgency: 'HIGH',
      conflicting_modality_alert: null,
      confirmed_facts: [
        {
          text: 'Elderly person experiencing high fever and breathing difficulty (respiratory distress).',
          source_tag: 'You said'
        },
        {
          text: 'Neighborhood has been without electricity and food supplies for 2 days.',
          source_tag: 'You said'
        }
      ],
      unverified_claims: [],
      missing_information: [
        'Age and existing chronic conditions (asthma, heart, diabetes) of the elderly patient',
        'Number of affected households needing emergency food and drinking water'
      ],
      follow_up_question: {
        en: 'Is the elderly person turning bluish around lips or unable to speak full sentences, and how many people need food/water?',
        hi: 'क्या बुजुर्ग के होंठ नीले पड़ रहे हैं या वे पूरा वाक्य बोलने में असमर्थ हैं, और कितने लोगों को भोजन-पानी की जरूरत है?'
      },
      secondary_risks: [
        'Acute respiratory failure / sepsis progression in elderly patient without oxygen or power',
        'Dehydration and malnutrition across isolated households after 48-hour outage',
        'Loss of mobile phone battery preventing further emergency communication'
      ],
      detected_language: 'hinglish',
      bilingual_summary: {
        en: 'HIGH urgency elderly medical distress (high fever + breathing difficulty) amid a 48-hour power and food outage. Route immediately to 112, 108 Ambulance, and 1070 Relief Control Room.',
        hi: 'उच्च प्राथमिकता चिकित्सा एवं राहत आपातकाल: 2 दिन से बिजली-भोजन बंद होने के बीच एक बुजुर्ग को तेज बुखार और सांस लेने में तकलीफ है। 112, 108 एम्बुलेंस और 1070 राहत कक्ष से तुरंत संपर्क करें।'
      },
      recommended_contact_ids: ['112', '108', '1070'],
      operator_script: {
        en: 'Medical emergency plus 48-hour area outage at 25.5941, 85.1376 (Mohalla Lane 4). An elderly person has high fever and breathing difficulty. Need oxygen-equipped 108 Ambulance immediately and 1070 relief rations/power support for the mohalla.',
        hi: 'स्थान 25.5941, 85.1376 (मोहल्ला लेन 4) पर 2 दिन से बिजली और खाना नहीं है। एक बुजुर्ग को तेज बुखार और सांस लेने में गंभीर तकलीफ है। कृपया तुरंत ऑक्सीजन वाली 108 एम्बुलेंस और राहत सहायता भेजें।'
      },
      role_briefs: {
        rescue_police:
          'ACCESS & RELIEF ESCORT: Coordinate local municipal ward access to Mohalla Lane 4 (25.5941, 85.1376) for ambulance entry and report 48-hour grid outage to disaster control (1070).',
        medical:
          'PRIORITY GERIATRIC RESPIRATORY DISPATCH: Elderly patient with high fever and dyspnea at 25.5941, 85.1376. Send oxygen-equipped 108 ambulance; evaluate SpO2, pneumonia/infection, and dehydration.',
        ngo_shelter:
          'COMMUNITY RATION & POWER RELIEF: Mobilize ready-to-eat food packets, ORS/clean drinking water, solar lanterns/power banks, and check vulnerable elderly residents in Mohalla Lane 4.'
      },
      user_action_checklist: [
        {
          en: 'Help the elderly person sit upright in a well-ventilated area and loosen tight clothing.',
          hi: 'बुजुर्ग को हवादार जगह पर सीधा बैठाएं और तंग कपड़े ढीले करें।'
        },
        {
          en: 'Offer small sips of clean water/ORS only if fully conscious and able to swallow safely.',
          hi: 'यदि वे पूरी तरह होश में हैं और निगल सकते हैं, तभी साफ पानी या ओआरएस के छोटे घूंट दें।'
        },
        {
          en: 'Enable phone battery saver mode and share exact lane landmark with neighbors.',
          hi: 'फोन का बैटरी सेवर मोड चालू करें और गली का सटीक लैंडमार्क पड़ोसियों के साथ साझा करें।'
        }
      ]
    }
  },
  {
    id: 'whatsapp_rumor_forward',
    badgeEn: 'Sample scenario (fictional)',
    badgeHi: 'नमूना परिदृश्य (काल्पनिक)',
    labelEn: '4. Forwarded WhatsApp Rumor',
    labelHi: '4. व्हाट्सएप फॉरवर्ड अफवाह जांच',
    text: 'URGENT FORWARD!! Little boy Raju missing near metro station since morning, share fast!!',
    visualContext:
      'Screenshot of viral social/WhatsApp message lacking date, specific metro station name, police FIR number, or verified guardian phone.',
    gps: {
      lat: 28.6328,
      lng: 77.2197,
      accuracy: 45,
      isLive: false,
      capturedAt: '2026-12-13T09:50:00+05:30',
      label: 'Last Known Location (Connaught Place Demo)'
    },
    landmark: 'Metro station unspecified in forwarded message',
    simulatedAnalysis: {
      primary_category: 'missing_person',
      urgency: 'MODERATE',
      conflicting_modality_alert: null,
      confirmed_facts: [
        {
          text: 'Forwarded message claims a boy named Raju is missing near an unspecified metro station.',
          source_tag: 'Unverified forward'
        }
      ],
      unverified_claims: [
        'Child disappearance claim originates from an unverified forwarded message without official report ID',
        'No timestamp/date or original eyewitness source is included in the forward'
      ],
      missing_information: [
        'Exact date and time the child was last seen',
        'Specific metro station name, city, and line',
        'Verified parent/guardian or local police station contact details'
      ],
      follow_up_question: {
        en: 'Do you personally know the family or exact metro station & date, or is this an unverified social forward?',
        hi: 'क्या आप परिवार या सटीक मेट्रो स्टेशन और तारीख को व्यक्तिगत रूप से जानते हैं, या यह एक असत्यापित फॉरवर्ड संदेश है?'
      },
      secondary_risks: [
        'Spread of viral panic or vigilante misinformation from unverified forwards',
        'Delays to real child-protection action if exact station and timestamp are missing'
      ],
      detected_language: 'en',
      bilingual_summary: {
        en: 'Unverified missing-child forward detected. Critical details (exact metro station, date, guardian verification) are missing. Do not amplify unverified rumors—verify with 112 or Childline 1098 first.',
        hi: 'असत्यापित लापता बच्चे का फॉरवर्ड संदेश मिला है। सटीक मेट्रो स्टेशन, तारीख और अभिभावक संपर्क गायब हैं। बिना पुष्टि आगे न भेजें—पहले 112 या चाइल्डलाइन 1098 पर जांच कराएं।'
      },
      recommended_contact_ids: ['112', '1098'],
      operator_script: {
        en: 'Reporting an unverified missing-child forward mentioning a boy named Raju near an unspecified metro station. Requesting Childline 1098 / Police 112 verification before any public circulation.',
        hi: 'राजू नाम के बच्चे के लापता होने का एक असत्यापित फॉरवर्ड संदेश मिला है जिसमें स्टेशन का नाम और तारीख नहीं है। कृपया 112 / चाइल्डलाइन 1098 के माध्यम से सत्यापन में सहायता करें।'
      },
      role_briefs: {
        rescue_police:
          'VERIFICATION CHECK ONLY [UNVERIFIED FORWARD]: Viral forward mentions missing boy "Raju" near unspecified metro station. Missing date, station name, and guardian contact. Cross-check against official missing-person FIRs before alert broadcast.',
        medical:
          'NO MEDICAL DISPATCH REQUIRED YET: Awaiting verification of incident authenticity, exact location, and child status.',
        ngo_shelter:
          'CHILDLINE COORDINATION: Route report through Childline (1098) verification desk; advise reporter not to repost unverified phone numbers or photos publicly.'
      },
      user_action_checklist: [
        {
          en: 'Do NOT forward the viral message further until verified by Police (112) or Childline (1098).',
          hi: 'पुलिस (112) या चाइल्डलाइन (1098) से पुष्टि हुए बिना इस संदेश को आगे न बढ़ाएं।'
        },
        {
          en: 'Ask the person who sent you the message for the exact metro station, date, and police complaint number.',
          hi: 'संदेश भेजने वाले व्यक्ति से सटीक मेट्रो स्टेशन, तारीख और पुलिस शिकायत संख्या पूछें।'
        },
        {
          en: 'If you have direct eyewitness info, call 1098 or 112 immediately with the exact station name.',
          hi: 'यदि आपके पास प्रत्यक्ष जानकारी है, तो तुरंत सटीक स्टेशन नाम के साथ 1098 या 112 पर कॉल करें।'
        }
      ]
    }
  }
]);
