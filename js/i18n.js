(function () {
  const LANG_KEY = 'solarLang';
  const listeners = [];

  const TRANSLATIONS = {
    en: {
      nav_product: 'Product',
      nav_how: 'How It Works',
      nav_features: 'Features',
      nav_about: 'About',
      nav_login: 'Login',
      nav_get_started: 'Get Started',
      nav_dashboard: 'Dashboard',
      nav_analyze: 'Analyze Rooftop',
      nav_projects: 'Projects',
      nav_reports: 'Reports',
      nav_profile: 'Profile',
      nav_logout: 'Logout',

      hero_eyebrow: 'GEOSPATIAL + GEMINI SOLAR INTELLIGENCE',
      hero_title: "Discover your rooftop's solar potential.",
      hero_sub: 'Search any Indian location, measure real building footprints, and get multilingual Gemini AI guidance on generation, costs, savings, and carbon impact.',
      hero_placeholder: 'Search location e.g. Akurdi, Pune',
      hero_cta: 'Analyze Rooftop',
      hero_tag: 'SATELLITE + GEMINI AI',

      how_title: 'How It Works',
      how_sub: 'Search → Select → Analyze → Gemini Advisor.',
      how_1_title: 'Search Location',
      how_1_desc: 'Find a real place using OpenStreetMap geocoding.',
      how_2_title: 'Select Rooftop',
      how_2_desc: 'Click a real building footprint or draw a rooftop boundary.',
      how_3_title: 'AI Analysis',
      how_3_desc: 'Combine measured roof area, NASA solar data, and Google Gemini.',
      how_4_title: 'Solar Report',
      how_4_desc: 'Save assessments, review recommendations, and export reports.',

      feat_title: 'Features',
      feat_sub: 'Real geospatial measurements paired with Google Gemini explanations in English, Hindi, and Marathi.',
      feat_1_title: 'Satellite Map',
      feat_1_desc: 'Esri World Imagery with OpenStreetMap overlay.',
      feat_2_title: 'Building Footprints',
      feat_2_desc: 'Real OpenStreetMap/Overpass building geometry.',
      feat_3_title: 'Gemini AI Advisor',
      feat_3_desc: 'Explains solar results, ROI, and practical next steps.',
      feat_4_title: 'Multilingual (EN / हिं / म)',
      feat_4_desc: 'Full interface and AI guidance in English, Hindi, and Marathi.',
      feat_5_title: 'Environmental Impact',
      feat_5_desc: 'CO₂ avoided, lifetime impact, and tree equivalents.',
      feat_6_title: 'Project History & PDF',
      feat_6_desc: 'Save analyses and download feasibility reports.',

      about_title: 'Honest solar estimates, never fake data.',
      about_sub: 'Live geospatial inputs and NASA POWER solar climatology are paired with transparent engineering assumptions and real Google Gemini API intelligence.',

      dash_title: 'Dashboard',
      dash_sub: 'Your rooftop solar analysis workspace.',
      dash_cta: '+ Analyze Rooftop',
      dash_total: 'Total Projects',
      dash_analyzed: 'Analyzed Rooftops',
      dash_capacity: 'Estimated Capacity',
      dash_savings: 'Annual Savings',
      dash_co2: 'CO₂ Avoided / Year',
      dash_recent: 'Recent Projects',
      dash_empty: 'No saved projects yet. Start an analysis.',

      analyze_title: 'Analyze Rooftop',
      analyze_sub: 'Real location, real building footprints, transparent solar math, and Google Gemini AI.',
      analyze_search_placeholder: 'Search location e.g. Pune, Maharashtra',
      analyze_search_btn: 'Search',
      analyze_user_type: 'User Type',
      analyze_user_homeowner: 'Homeowner',
      analyze_user_society: 'Housing Society',
      analyze_user_business: 'Small Business',
      analyze_bill_label: 'Monthly Electricity Bill (₹, optional)',
      analyze_bill_placeholder: 'e.g. 3500',
      analyze_selected_title: 'Selected Rooftop',
      analyze_selected_hint: 'Click a building footprint or draw a polygon/rectangle on the map.',
      analyze_none: 'No rooftop selected.',
      analyze_run_btn: 'Run Solar Analysis',
      analyze_save_btn: 'Save Project',
      analyze_result_title: 'Solar Analysis Result',
      analyze_env_title: 'Environmental Impact',
      res_roof_area: 'Roof Area',
      res_usable_area: 'Usable Area',
      res_system_size: 'System Size',
      res_panels: 'Panels (550 Wp)',
      res_annual_energy: 'Annual Energy',
      res_est_cost: 'Est. Cost',
      res_annual_savings: 'Annual Savings',
      res_payback: 'Payback',
      env_annual_co2: 'Annual CO₂ Avoided',
      env_lifetime_co2: '25-Year CO₂ Avoided',
      env_trees: 'Tree Equivalent',

      ai_title: 'Gemini AI Solar Advisor',
      ai_badge_ready: 'Gemini Connected',
      ai_badge_missing: 'API Key Needed',
      ai_generate_btn: 'Generate AI Insights',
      ai_generating: 'Asking Google Gemini…',
      ai_empty_hint: 'Run a solar analysis on a rooftop first, or ask any rooftop solar question below.',
      ai_rec_title: 'AI-Powered Recommendations',
      ai_next_title: 'Recommended Next Steps',
      ai_chat_title: 'Ask Gemini Assistant',
      ai_chat_placeholder: 'Ask about subsidy, appliances, payback, panels…',
      ai_chat_send: 'Ask',
      ai_chip_1: 'Explain my savings & PM Surya Ghar subsidy',
      ai_chip_2: 'What appliances can this capacity run?',
      ai_chip_3: 'Best panel & inverter advice for my roof?',

      proj_title: 'Projects',
      proj_sub: 'Saved rooftop analyses.',
      proj_new: '+ New Project',
      proj_empty: 'No projects saved yet.',

      rep_title: 'Reports',
      rep_sub: 'Solar feasibility reports with Gemini AI guidance.',
      rep_new: '+ New Analysis',
      rep_empty_title: 'No reports yet',
      rep_empty_desc: 'Go to Analyze Rooftop, select a building or draw a rooftop, run the analysis, then click Save Project.',
      rep_download: 'Download PDF',
      rep_print: 'Print / Multilingual PDF',

      prof_title: 'Profile',
      prof_sub: 'Account and analysis preferences.',
      prof_account: 'Account',
      prof_email: 'Email',
      prof_name: 'Display Name',
      prof_lang: 'Preferred Language',
      prof_save: 'Save Changes'
    },
    hi: {
      nav_product: 'उत्पाद',
      nav_how: 'कैसे काम करता है',
      nav_features: 'विशेषताएँ',
      nav_about: 'परिचय',
      nav_login: 'लॉगिन',
      nav_get_started: 'शुरू करें',
      nav_dashboard: 'डैशबोर्ड',
      nav_analyze: 'छत विश्लेषण',
      nav_projects: 'प्रोजेक्ट्स',
      nav_reports: 'रिपोर्ट्स',
      nav_profile: 'प्रोफ़ाइल',
      nav_logout: 'लॉगआउट',

      hero_eyebrow: 'भू-स्थानिक + जेमिनी सोलर इंटेलिजेंस',
      hero_title: 'अपनी छत की सौर ऊर्जा क्षमता जानें।',
      hero_sub: 'भारत में कोई भी स्थान खोजें, असली इमारत की छत चुनें और अंग्रेज़ी, हिन्दी या मराठी में जेमिनी AI से बिजली उत्पादन, लागत, बचत और कार्बन लाभ समझें।',
      hero_placeholder: 'स्थान खोजें जैसे Akurdi, Pune',
      hero_cta: 'छत का विश्लेषण करें',
      hero_tag: 'सैटेलाइट + जेमिनी AI',

      how_title: 'यह कैसे काम करता है',
      how_sub: 'खोजें → चुनें → विश्लेषण करें → जेमिनी सलाहकार।',
      how_1_title: 'स्थान खोजें',
      how_1_desc: 'OpenStreetMap जियोकोडिंग से अपना क्षेत्र खोजें।',
      how_2_title: 'छत चुनें',
      how_2_desc: 'इमारत की छत पर क्लिक करें या खुद सीमा बनाएँ।',
      how_3_title: 'AI विश्लेषण',
      how_3_desc: 'मापा गया क्षेत्रफल, NASA सोलर डेटा और Google Gemini का उपयोग करें।',
      how_4_title: 'सोलर रिपोर्ट',
      how_4_desc: 'विश्लेषण सहेजें, सुझाव देखें और रिपोर्ट डाउनलोड करें।',

      feat_title: 'मुख्य विशेषताएँ',
      feat_sub: 'अंग्रेज़ी, हिन्दी और मराठी में वास्तविक मानचित्र डेटा और Google Gemini मार्गदर्शन।',
      feat_1_title: 'सैटेलाइट मानचित्र',
      feat_1_desc: 'Esri सैटेलाइट इमेजरी और OpenStreetMap ओवरले।',
      feat_2_title: 'बिल्डिंग फुटप्रिंट',
      feat_2_desc: 'OpenStreetMap/Overpass से वास्तविक छत आकार।',
      feat_3_title: 'जेमिनी AI सलाहकार',
      feat_3_desc: 'सोलर परिणाम, ROI और व्यावहारिक सुझाव समझाता है।',
      feat_4_title: 'बहुभाषी (EN / हिं / म)',
      feat_4_desc: 'अंग्रेज़ी, हिन्दी और मराठी में पूरा इंटरफ़ेस और AI सहायता।',
      feat_5_title: 'पर्यावरणीय प्रभाव',
      feat_5_desc: 'CO₂ कमी, 25-वर्षीय प्रभाव और पेड़ों के बराबर लाभ।',
      feat_6_title: 'प्रोजेक्ट इतिहास व PDF',
      feat_6_desc: 'विश्लेषण सहेजें और रिपोर्ट प्राप्त करें।',

      about_title: 'ईमानदार सोलर अनुमान, नकली डेटा कभी नहीं।',
      about_sub: 'लाइव भू-स्थानिक इनपुट और NASA POWER सोलर डेटा को पारदर्शी इंजीनियरिंग मानकों और वास्तविक Google Gemini API के साथ जोड़ा गया है।',

      dash_title: 'डैशबोर्ड',
      dash_sub: 'आपका रूफटॉप सोलर विश्लेषण कार्यक्षेत्र।',
      dash_cta: '+ छत विश्लेषण करें',
      dash_total: 'कुल प्रोजेक्ट्स',
      dash_analyzed: 'विश्लेषित छतें',
      dash_capacity: 'अनुमानित क्षमता',
      dash_savings: 'वार्षिक बचत',
      dash_co2: 'वार्षिक CO₂ कमी',
      dash_recent: 'हाल के प्रोजेक्ट्स',
      dash_empty: 'अभी कोई प्रोजेक्ट सहेजा नहीं गया है। नया विश्लेषण शुरू करें।',

      analyze_title: 'छत विश्लेषण',
      analyze_sub: 'वास्तविक स्थान, बिल्डिंग फुटप्रिंट, पारदर्शी सोलर गणना और Google Gemini AI।',
      analyze_search_placeholder: 'स्थान खोजें जैसे Pune, Maharashtra',
      analyze_search_btn: 'खोजें',
      analyze_user_type: 'उपयोगकर्ता प्रकार',
      analyze_user_homeowner: 'मकान मालिक',
      analyze_user_society: 'हाउसिंग सोसाइटी',
      analyze_user_business: 'छोटा व्यवसाय',
      analyze_bill_label: 'मासिक बिजली बिल (₹, वैकल्पिक)',
      analyze_bill_placeholder: 'जैसे 3500',
      analyze_selected_title: 'चयनित छत',
      analyze_selected_hint: 'मैप पर किसी इमारत पर क्लिक करें या अपनी छत का आकार बनाएँ।',
      analyze_none: 'कोई छत चयनित नहीं है।',
      analyze_run_btn: 'सोलर विश्लेषण चलाएँ',
      analyze_save_btn: 'प्रोजेक्ट सहेजें',
      analyze_result_title: 'सोलर विश्लेषण परिणाम',
      analyze_env_title: 'पर्यावरणीय प्रभाव',
      res_roof_area: 'छत का क्षेत्रफल',
      res_usable_area: 'उपयोगी क्षेत्रफल',
      res_system_size: 'सिस्टम क्षमता',
      res_panels: 'पैनल (550 Wp)',
      res_annual_energy: 'वार्षिक बिजली',
      res_est_cost: 'अनुमानित लागत',
      res_annual_savings: 'वार्षिक बचत',
      res_payback: 'पेबैक अवधि',
      env_annual_co2: 'वार्षिक CO₂ कमी',
      env_lifetime_co2: '25-वर्षीय CO₂ कमी',
      env_trees: 'पेड़ों के बराबर',

      ai_title: 'जेमिनी AI सोलर सलाहकार',
      ai_badge_ready: 'जेमिनी जुड़ा हुआ है',
      ai_badge_missing: 'API कुंजी आवश्यक',
      ai_generate_btn: 'AI सुझाव प्राप्त करें',
      ai_generating: 'Google Gemini से पूछ रहे हैं…',
      ai_empty_hint: 'पहले किसी छत का सोलर विश्लेषण चलाएँ, या नीचे कोई भी सोलर प्रश्न पूछें।',
      ai_rec_title: 'AI-आधारित सुझाव',
      ai_next_title: 'अगले व्यावहारिक कदम',
      ai_chat_title: 'जेमिनी सहायक से पूछें',
      ai_chat_placeholder: 'सब्सिडी, उपकरण, पेबैक या पैनल के बारे में पूछें…',
      ai_chat_send: 'पूछें',
      ai_chip_1: 'मेरी बचत और PM सूर्य घर सब्सिडी समझाएँ',
      ai_chip_2: 'इस क्षमता से कौन-से उपकरण चल सकते हैं?',
      ai_chip_3: 'मेरी छत के लिए सही पैनल और इन्वर्टर सलाह?',

      proj_title: 'प्रोजेक्ट्स',
      proj_sub: 'सहेजे गए छत विश्लेषण।',
      proj_new: '+ नया प्रोजेक्ट',
      proj_empty: 'अभी कोई प्रोजेक्ट सहेजा नहीं गया है।',

      rep_title: 'रिपोर्ट्स',
      rep_sub: 'जेमिनी AI मार्गदर्शन सहित सोलर व्यवहार्यता रिपोर्ट्स।',
      rep_new: '+ नया विश्लेषण',
      rep_empty_title: 'अभी कोई रिपोर्ट नहीं है',
      rep_empty_desc: 'छत विश्लेषण पर जाएँ, इमारत चुनें, विश्लेषण चलाएँ और प्रोजेक्ट सहेजें।',
      rep_download: 'PDF डाउनलोड करें',
      rep_print: 'प्रिंट / बहुभाषी PDF',

      prof_title: 'प्रोफ़ाइल',
      prof_sub: 'खाता और विश्लेषण प्राथमिकताएँ।',
      prof_account: 'खाता',
      prof_email: 'ईमेल',
      prof_name: 'प्रदर्शित नाम',
      prof_lang: 'पसंदीदा भाषा',
      prof_save: 'बदलाव सहेजें'
    },
    mr: {
      nav_product: 'उत्पादन',
      nav_how: 'कसे कार्य करते',
      nav_features: 'वैशिष्ट्ये',
      nav_about: 'माहिती',
      nav_login: 'लॉगिन',
      nav_get_started: 'सुरू करा',
      nav_dashboard: 'डॅशबोर्ड',
      nav_analyze: 'छत विश्लेषण',
      nav_projects: 'प्रकल्प',
      nav_reports: 'अहवाल',
      nav_profile: 'प्रोफाइल',
      nav_logout: 'लॉगआउट',

      hero_eyebrow: 'भू-स्थानिक + जेमिनी सोलर इंटेलिजन्स',
      hero_title: 'तुमच्या छताची सौर ऊर्जा क्षमता जाणून घ्या.',
      hero_sub: 'कोणतेही भारतीय ठिकाण शोधा, प्रत्यक्ष इमारतीचे क्षेत्रफळ मोजा आणि मराठी, हिन्दी किंवा इंग्रजीत जेमिनी AI कडून वीजनिर्मिती, खर्च, बचत व पर्यावरण लाभ समजून घ्या.',
      hero_placeholder: 'ठिकाण शोधा उदा. Akurdi, Pune',
      hero_cta: 'छताचे विश्लेषण करा',
      hero_tag: 'सॅटेलाइट + जेमिनी AI',

      how_title: 'हे कसे कार्य करते',
      how_sub: 'शोधा → निवडा → विश्लेषण करा → जेमिनी सल्लागार.',
      how_1_title: 'ठिकाण शोधा',
      how_1_desc: 'OpenStreetMap वापरून तुमचे ठिकाण शोधा.',
      how_2_title: 'छत निवडा',
      how_2_desc: 'इमारतीवर क्लिक करा किंवा स्वतः छताची सीमा काढा.',
      how_3_title: 'AI विश्लेषण',
      how_3_desc: 'मोजलेले क्षेत्रफळ, NASA सौर डेटा आणि Google Gemini वापरा.',
      how_4_title: 'सोलर अहवाल',
      how_4_desc: 'विश्लेषण जतन करा, शिफारसी वाचा आणि अहवाल डाउनलोड करा.',

      feat_title: 'वैशिष्ट्ये',
      feat_sub: 'मराठी, हिन्दी आणि इंग्रजीत प्रत्यक्ष नकाशा डेटा व Google Gemini मार्गदर्शन.',
      feat_1_title: 'सॅटेलाइट नकाशा',
      feat_1_desc: 'Esri उपग्रह छायाचित्रण आणि OpenStreetMap लेयर.',
      feat_2_title: 'इमारतींचे क्षेत्रफळ',
      feat_2_desc: 'OpenStreetMap/Overpass मधून प्रत्यक्ष इमारत आकार.',
      feat_3_title: 'जेमिनी AI सल्लागार',
      feat_3_desc: 'सोलर आकडेवारी, ROI आणि व्यावहारिक सल्ला समजावतो.',
      feat_4_title: 'बहुभाषिक (EN / हिं / म)',
      feat_4_desc: 'इंग्रजी, हिन्दी आणि मराठीत संपूर्ण इंटरफेस व AI संवाद.',
      feat_5_title: 'पर्यावरणीय प्रभाव',
      feat_5_desc: 'CO₂ बचत, २५ वर्षांचा प्रभाव आणि झाडांचे प्रमाण.',
      feat_6_title: 'प्रकल्प इतिहास व PDF',
      feat_6_desc: 'विश्लेषण जतन करा आणि अहवाल मिळवा.',

      about_title: 'प्रामाणिक सौर अंदाज, बनावट डेटा कधीही नाही.',
      about_sub: 'थेट भू-स्थानिक माहिती व NASA POWER सौर डेटा, पारदर्शक अभियांत्रिकी गृहितके आणि प्रत्यक्ष Google Gemini API यांचे एकत्रीकरण.',

      dash_title: 'डॅशबोर्ड',
      dash_sub: 'तुमचे रूफटॉप सोलर विश्लेषण कार्यक्षेत्र.',
      dash_cta: '+ छत विश्लेषण करा',
      dash_total: 'एकूण प्रकल्प',
      dash_analyzed: 'विश्लेषित छते',
      dash_capacity: 'अंदाजित क्षमता',
      dash_savings: 'वार्षिक बचत',
      dash_co2: 'वार्षिक CO₂ बचत',
      dash_recent: 'अलीकडील प्रकल्प',
      dash_empty: 'अद्याप कोणताही प्रकल्प जतन केलेला नाही. नवीन विश्लेषण सुरू करा.',

      analyze_title: 'छत विश्लेषण',
      analyze_sub: 'प्रत्यक्ष ठिकाण, इमारतीचे क्षेत्रफळ, पारदर्शक गणना आणि Google Gemini AI.',
      analyze_search_placeholder: 'ठिकाण शोधा उदा. Pune, Maharashtra',
      analyze_search_btn: 'शोधा',
      analyze_user_type: 'वापरकर्ता प्रकार',
      analyze_user_homeowner: 'घरमालक',
      analyze_user_society: 'हाऊसिंग सोसायटी',
      analyze_user_business: 'लहान व्यवसाय',
      analyze_bill_label: 'मासिक वीज बिल (₹, ऐच्छिक)',
      analyze_bill_placeholder: 'उदा. 3500',
      analyze_selected_title: 'निवडलेले छत',
      analyze_selected_hint: 'नकाशावर इमारतीवर क्लिक करा किंवा छताचा आकार काढा.',
      analyze_none: 'कोणतेही छत निवडलेले नाही.',
      analyze_run_btn: 'सोलर विश्लेषण सुरू करा',
      analyze_save_btn: 'प्रकल्प जतन करा',
      analyze_result_title: 'सोलर विश्लेषण निकाल',
      analyze_env_title: 'पर्यावरणीय प्रभाव',
      res_roof_area: 'छताचे क्षेत्रफळ',
      res_usable_area: 'वापरण्यायोग्य क्षेत्रफळ',
      res_system_size: 'प्रणाली क्षमता',
      res_panels: 'पॅनेल (550 Wp)',
      res_annual_energy: 'वार्षिक वीजनिर्मिती',
      res_est_cost: 'अंदाजित खर्च',
      res_annual_savings: 'वार्षिक बचत',
      res_payback: 'परतावा कालावधी',
      env_annual_co2: 'वार्षिक CO₂ बचत',
      env_lifetime_co2: '२५ वर्षांची CO₂ बचत',
      env_trees: 'झाडांच्या समतुल्य',

      ai_title: 'जेमिनी AI सोलर सल्लागार',
      ai_badge_ready: 'जेमिनी जोडलेले आहे',
      ai_badge_missing: 'API की आवश्यक',
      ai_generate_btn: 'AI सल्ला मिळवा',
      ai_generating: 'Google Gemini कडून माहिती घेत आहे…',
      ai_empty_hint: 'प्रथम छताचे सोलर विश्लेषण करा, किंवा खाली कोणताही सौर प्रश्न विचारा.',
      ai_rec_title: 'AI-आधारित शिफारसी',
      ai_next_title: 'पुढील व्यावहारिक पावले',
      ai_chat_title: 'जेमिनी सहाय्यकाला विचारा',
      ai_chat_placeholder: 'सबसिडी, उपकरणे, परतावा किंवा पॅनेलबद्दल विचारा…',
      ai_chat_send: 'विचारा',
      ai_chip_1: 'माझी बचत आणि PM सूर्य घर सबसिडी समजावून सांगा',
      ai_chip_2: 'या क्षमतेवर कोणती उपकरणे चालू शकतात?',
      ai_chip_3: 'माझ्या छतासाठी योग्य पॅनेल व इन्व्हर्टर सल्ला?',

      proj_title: 'प्रकल्प',
      proj_sub: 'जतन केलेली छत विश्लेषणे.',
      proj_new: '+ नवीन प्रकल्प',
      proj_empty: 'अद्याप कोणतेही प्रकल्प जतन केलेले नाहीत.',

      rep_title: 'अहवाल',
      rep_sub: 'जेमिनी AI मार्गदर्शनासह सौर व्यवहार्यता अहवाल.',
      rep_new: '+ नवीन विश्लेषण',
      rep_empty_title: 'अद्याप कोणताही अहवाल नाही',
      rep_empty_desc: 'छत विश्लेषण पृष्ठावर जा, इमारत निवडा, विश्लेषण करा आणि प्रकल्प जतन करा.',
      rep_download: 'PDF डाउनलोड करा',
      rep_print: 'प्रिंट / बहुभाषिक PDF',

      prof_title: 'प्रोफाइल',
      prof_sub: 'खाते आणि विश्लेषण प्राधान्ये.',
      prof_account: 'खाते',
      prof_email: 'ईमेल',
      prof_name: 'नाव',
      prof_lang: 'पसंतीची भाषा',
      prof_save: 'बदल जतन करा'
    }
  };

  function getLang() {
    const saved = localStorage.getItem(LANG_KEY);
    return TRANSLATIONS[saved] ? saved : 'en';
  }

  function t(key) {
    const lang = getLang();
    return (TRANSLATIONS[lang] && TRANSLATIONS[lang][key]) || TRANSLATIONS.en[key] || key;
  }

  function applyTranslations() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (key) el.setAttribute('placeholder', t(key));
    });
    document.querySelectorAll('.lang-pill button').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === getLang());
    });
  }

  function setLang(lang) {
    if (!TRANSLATIONS[lang]) return;
    localStorage.setItem(LANG_KEY, lang);
    applyTranslations();
    listeners.forEach((fn) => {
      try {
        fn(lang);
      } catch (_e) {}
    });
  }

  function onChange(fn) {
    if (typeof fn === 'function') listeners.push(fn);
  }

  function mountLangSwitcher(targetSelector = '#langSwitcher') {
    const host = document.querySelector(targetSelector);
    if (!host) return;
    host.innerHTML =
      '<div class="lang-pill" role="group" aria-label="Language">' +
      '<button type="button" data-lang="en">EN</button>' +
      '<button type="button" data-lang="hi">हिन्दी</button>' +
      '<button type="button" data-lang="mr">मराठी</button>' +
      '</div>';
    host.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => setLang(btn.dataset.lang));
    });
    applyTranslations();
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatMoney(n) {
    return '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN');
  }

  window.SolarI18n = {
    getLang,
    setLang,
    t,
    applyTranslations,
    mountLangSwitcher,
    onChange,
    escapeHtml,
    formatMoney
  };

  document.addEventListener('DOMContentLoaded', () => {
    mountLangSwitcher();
    applyTranslations();
  });
})();
