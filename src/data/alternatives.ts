export interface AlternativeData {
  path: string;
  productName: string;
  arabicName: string;
  price: number;
  category: string;
  originalName: string;
  originalArabic: string;
  originalPriceText: string; metaDescription?: string;
  originalSource: string;
  notes: string;
  originalNotes: string;
  missingNotes: string;
  productPath: string;
  image: string;
}

export const ALTERNATIVES: AlternativeData[] = [
  {
    path: '/بديل-كريد-أفينتوس',
    productName: 'Aura Noir',
    arabicName: 'أورا نوار',
    price: 120,
    category: 'رجالي',
    originalName: 'Creed Aventus',
    originalArabic: 'كريد أفينتوس',
    originalPriceText: '28,850 جنيهًا لـ100 مل',
    originalSource: 'رامفا بيوتي، تم التحقق في 15 ديسمبر 2026',
    notes: 'أناناس وبرغموت وتفاح، ثم باتشولي وياسمين وورد، وقاعدة مسك وطحلب بلوط وفانيليا',
    originalNotes: 'أناناس وكشمش أسود وتفاح وبرغموت، ثم بتولا وباتشولي وياسمين وورد، وقاعدة مسك وطحلب بلوط وعنبر رمادي وفانيليا',
    missingNotes: 'الكشمش الأسود والبتولا والعنبر الرمادي موجودة في الأصل ومش موجودة في أورا نوار',
    productPath: '/perfume/aura-noir--1',
    image: '/images/perfumes/aura_noir.png',
  },
  {
    path: '/بديل-باكارا-روج-540',
    productName: 'Aura Rose',
    arabicName: 'أورا روز',
    price: 95,
    category: 'نسائي',
    originalName: 'Baccarat Rouge 540',
    originalArabic: 'باكارا روج 540',
    originalPriceText: '37,500 جنيه لإكستريت 70 مل في رامفا بيوتي، و26,877 جنيهًا في صيدلية مي', metaDescription: 'أورا روز، مستوحى من Baccarat Rouge 540، بـ95 جنيه. الأصل 37,500 جنيه (رامفا بيوتي) و26,877 (صيدلية مي) لإكستريت 70 مل. رائحة من نفس العائلة، ليست مطابقة للأصلي.',
    originalSource: 'رامفا بيوتي وصيدلية مي، تم التحقق في 15 ديسمبر 2026',
    notes: 'زعفران وياسمين، ثم خشب عنبر، وقاعدة راتنج تنوب وأرز',
    originalNotes: 'زعفران وياسمين، ثم خشب عنبر وعنبر رمادي، وقاعدة راتنج تنوب وأرز',
    missingNotes: 'العنبر الرمادي موجود في الأصل ومش موجود في أورا روز',
    productPath: '/perfume/aura-rose--2',
    image: '/images/perfumes/aura_rose.png',
  },
  {
    path: '/بديل-عود-وود',
    productName: 'Aura Oud',
    arabicName: 'أورا عود',
    price: 150,
    category: 'للجنسين',
    originalName: 'Tom Ford Oud Wood',
    originalArabic: 'توم فورد عود وود',
    originalPriceText: '44,100 جنيه لـ100 مل في رامفا بيوتي، و21,855 جنيهًا في صيدلية مي', metaDescription: 'أورا عود، مستوحى من Tom Ford Oud Wood، بـ150 جنيه. الأصل 44,100 جنيه (رامفا بيوتي) و21,855 (صيدلية مي) لـ100 مل. رائحة من نفس العائلة، ليست مطابقة للأصلي.',
    originalSource: 'رامفا بيوتي وصيدلية مي، تم التحقق في 15 ديسمبر 2026، والسعر بيختلف من متجر لمتجر',
    notes: 'خشب ورد وهيل، ثم عود وخشب صندل، وقاعدة تونكا وعنبر',
    originalNotes: 'عود وخشب ورد وهيل وفلفل صيني، ثم خشب صندل ونجيل هند، وقاعدة تونكا وعنبر وفانيليا',
    missingNotes: 'الفلفل الصيني ونجيل الهند والفانيليا موجودة في الأصل ومش موجودة في أورا عود',
    productPath: '/perfume/aura-oud--3',
    image: '/images/perfumes/aura_oud.png',
  },
  {
    path: '/بديل-شانيل-نمبر-5',
    productName: 'Aura Blanc',
    arabicName: 'أورا بلان',
    price: 85,
    category: 'نسائي',
    originalName: 'Chanel No. 5',
    originalArabic: 'شانيل نمبر 5',
    originalPriceText: '12,430 جنيهًا لـ100 مل',
    originalSource: 'رامفا بيوتي، تم التحقق في 15 ديسمبر 2026',
    notes: 'ألدهيدات ويلانغ يلانغ، ثم ورد وياسمين، وقاعدة خشب صندل وفانيليا',
    originalNotes: 'ألدهيدات ويلانغ يلانغ ونيرولي وبرغموت وليمون، ثم ورد وياسمين وزنبق الوادي وسوسن، وقاعدة خشب صندل وفانيليا ومسك وعنبر وباتشولي',
    missingNotes: 'الأصل فيه نوتات أكتر بكتير من أورا بلان، فالريحة أبسط وأهدى',
    productPath: '/perfume/aura-blanc--4',
    image: '/images/perfumes/aura_blanc.png',
  },
  {
    path: '/بديل-بلو-دي-شانيل',
    productName: 'Aura Bleu',
    arabicName: 'أورا بلو',
    price: 110,
    category: 'رجالي',
    originalName: 'Bleu de Chanel',
    originalArabic: 'بلو دي شانيل',
    originalPriceText: '12,975 جنيهًا لـ EDP 100 مل، و15,937 جنيهًا لـ Parfum 100 مل', metaDescription: 'أورا بلو (Aura Bleu)، مستوحى من Bleu de Chanel، بـ110 جنيه. الأصل 12,975 جنيه لـ EDP 100 مل و15,937 لـ Parfum 100 مل. رائحة من نفس العائلة، ليست مطابقة للأصلي.',
    originalSource: 'دليل أسعار رامفا، تم التحقق في 15 ديسمبر 2026',
    notes: 'جريب فروت وليمون، ثم زنجبيل وجوزة طيب، وقاعدة بخور وخشب أرز',
    originalNotes: 'جريب فروت وليمون ونعناع وفلفل وردي، ثم زنجبيل وجوزة طيب وياسمين، وقاعدة بخور وخشب أرز وخشب صندل وباتشولي ونجيل هند',
    missingNotes: 'الأصل فيه نعناع وفلفل وردي وياسمين وخشب صندل وباتشولي ونجيل هند مش موجودة في أورا بلو',
    productPath: '/perfume/aura-bleu--5',
    image: '/images/perfumes/aura_bleu.png',
  },
  {
    path: '/بديل-أمواج-ريفليكشن',
    productName: 'Aura Gold',
    arabicName: 'أورا جولد',
    price: 130,
    category: 'للجنسين',
    originalName: 'Amouage Reflection Man',
    originalArabic: 'أمواج ريفليكشن مان',
    originalPriceText: '20,790 جنيهًا لـ100 مل (قبل التخفيض 23,100 جنيه)', metaDescription: 'أورا جولد (Aura Gold)، مستوحى من Amouage Reflection Man، بـ130 جنيه. الأصل 20,790 جنيه لـ100 مل (قبل التخفيض 23,100). رائحة من نفس العائلة، ليست مطابقة للأصلي.',
    originalSource: 'رامفا، تم التحقق في 15 ديسمبر 2026',
    notes: 'إكليل جبل وفلفل أحمر، ثم جذور سوسن وياسمين، وقاعدة خشب صندل ونجيل هند',
    originalNotes: 'إكليل جبل وفلفل أحمر وورق برتقال مر، ثم جذور سوسن وياسمين ونيرولي، وقاعدة خشب صندل ونجيل هند وباتشولي وخشب أرز',
    missingNotes: 'ورق البرتقال المر والنيرولي والباتشولي وخشب الأرز موجودة في الأصل ومش موجودة في أورا جولد',
    productPath: '/perfume/aura-gold--6',
    image: '/images/perfumes/aura_gold.png',
  },
];

