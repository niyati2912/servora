export const cities = [
  { name: "Chandigarh", region: "Chandigarh", group: "Tricity & nearby", mark: "CH", landmark: "Capitol Complex & Open Hand Monument", art: "capitol", x: 644, y: 162 },
  { name: "Mohali", region: "Punjab", group: "Tricity & nearby", mark: "MO", landmark: "PCA Stadium & IT skyline", art: "skyline", x: 598, y: 186 },
  { name: "Panchkula", region: "Haryana", group: "Tricity & nearby", mark: "PK", landmark: "Cactus Garden & Morni Hills", art: "garden", x: 696, y: 158 },
  { name: "Patiala", region: "Punjab", group: "Punjab", mark: "PT", landmark: "Qila Mubarak & Baradari Gardens", art: "palace", x: 472, y: 304 },
  { name: "Amritsar", region: "Punjab", group: "Punjab", mark: "AS", landmark: "Sri Harmandir Sahib", art: "temple", x: 88, y: 78 },
  { name: "Ludhiana", region: "Punjab", group: "Punjab", mark: "LD", landmark: "Victoria Memorial Clock Tower", art: "clocktower", x: 294, y: 196 },
  { name: "Kurukshetra", region: "Haryana", group: "Haryana", mark: "KK", landmark: "Brahma Sarovar & Rath Monument", art: "temple", x: 646, y: 408 },
  { name: "Karnal", region: "Haryana", group: "Haryana", mark: "KN", landmark: "Karna Lake & Historic Gateway", art: "gateway", x: 678, y: 458 },
  { name: "Jalandhar", region: "Punjab", group: "Punjab", mark: "JL", landmark: "Devi Talab Mandir & Sports Complex", art: "temple", x: 196, y: 126 },
  { name: "Bathinda", region: "Punjab", group: "Punjab", mark: "BT", landmark: "Qila Mubarak Brick Bastions", art: "fort", x: 150, y: 338 },
  { name: "Sirhind", region: "Punjab", group: "Punjab", mark: "SH", landmark: "Aam Khas Bagh & Mughal Gardens", art: "garden", x: 452, y: 232 },
  { name: "Rajpura", region: "Punjab", group: "Tricity & nearby", mark: "RP", landmark: "Local markets & heritage architecture", art: "gateway", x: 556, y: 266 },
  { name: "Yamunanagar", region: "Haryana", group: "Haryana", mark: "YN", landmark: "Hathnikund Barrage & Kalesar Hills", art: "barrage", x: 766, y: 286 },
  { name: "Ambala", region: "Haryana", group: "Haryana", mark: "AM", landmark: "Rani Ka Talab & Cantonment Arches", art: "waterTank", x: 626, y: 302 },
  { name: "Zirakpur", region: "Punjab", group: "Tricity & nearby", mark: "ZI", landmark: "Elevated Flyover & Chhatbir Gateway", art: "skyline", x: 644, y: 214 },
  { name: "Samana", region: "Punjab", group: "Punjab", mark: "SM", landmark: "Mughal Gateway & Historic Ramparts", art: "gateway", x: 392, y: 326 },
  { name: "Khanna", region: "Punjab", group: "Punjab", mark: "KH", landmark: "Grain Market & Historic Sarai", art: "grainMarket", x: 378, y: 222 },
  { name: "Shahabad Markanda", region: "Haryana", group: "Haryana", mark: "SB", landmark: "Markandeshwar Temple & Markanda River", art: "temple", x: 640, y: 360 }
];

export const cityConnections = [
  ["Amritsar", "Jalandhar"],
  ["Jalandhar", "Ludhiana"],
  ["Ludhiana", "Khanna"],
  ["Ludhiana", "Bathinda"],
  ["Khanna", "Sirhind"],
  ["Sirhind", "Rajpura"],
  ["Sirhind", "Patiala"],
  ["Patiala", "Samana"],
  ["Patiala", "Rajpura"],
  ["Patiala", "Ambala"],
  ["Samana", "Bathinda"],
  ["Rajpura", "Mohali"],
  ["Rajpura", "Zirakpur"],
  ["Rajpura", "Ambala"],
  ["Chandigarh", "Mohali"],
  ["Chandigarh", "Panchkula"],
  ["Chandigarh", "Zirakpur"],
  ["Mohali", "Zirakpur"],
  ["Panchkula", "Zirakpur"],
  ["Panchkula", "Yamunanagar"],
  ["Zirakpur", "Ambala"],
  ["Ambala", "Yamunanagar"],
  ["Ambala", "Shahabad Markanda"],
  ["Shahabad Markanda", "Kurukshetra"],
  ["Kurukshetra", "Karnal"]
];

export const fallbackServices = [
  {
    _id: 'demo-house-help', name: 'House Help', slug: 'hourly-household-help',
    category: 'Household Help', providerType: 'home_service',
    description: 'A helping hand for everyday chores, tidying and the little things that add up.',
    pricingType: 'hourly', basePrice: 299, estimatedDurationMinutes: 120,
    tags: ['house help', 'chores', 'hourly'], imageKey: 'house'
  },
  {
    _id: 'demo-cleaning', name: 'Home Cleaning', slug: 'full-home-deep-cleaning',
    category: 'Cleaning', providerType: 'home_service',
    description: 'Give your space a refresh with thoughtful, detail-first cleaning support.',
    pricingType: 'starting_at', basePrice: 499, estimatedDurationMinutes: 90,
    tags: ['cleaning', 'deep cleaning'], imageKey: 'cleaning'
  },
  {
    _id: 'demo-babysitting', name: 'Babysitting & Childcare', slug: 'babysitting-childcare',
    category: 'Babysitting', providerType: 'home_service',
    description: 'Book trusted babysitting and attentive daytime or evening childcare at home.',
    pricingType: 'hourly', basePrice: 349, estimatedDurationMinutes: 120,
    tags: ['babysitting', 'babysitter', 'childcare', 'nanny', 'kids'], imageKey: 'babysitting'
  },
  {
    _id: 'demo-cook', name: 'Home Cook', slug: 'home-cook',
    category: 'Cooking', providerType: 'home_service',
    description: 'Everyday meal prep and kitchen support, with help that fits your routine.',
    pricingType: 'starting_at', basePrice: 399, estimatedDurationMinutes: 90,
    tags: ['cook', 'kitchen', 'meal prep'], imageKey: 'cook'
  },
  {
    _id: 'demo-plumbing', name: 'Plumbing', slug: 'plumbing-repair',
    category: 'Plumbing', providerType: 'home_service',
    description: 'Get help with leaking taps, fittings and those small fixes at home.',
    pricingType: 'starting_at', basePrice: 199, estimatedDurationMinutes: 60,
    tags: ['plumber', 'repair'], imageKey: 'plumbing'
  },
  {
    _id: 'demo-electrician', name: 'Electrical Work', slug: 'electrical-repair',
    category: 'Electrical', providerType: 'home_service',
    description: 'Find support for common electrical repairs and household installations.',
    pricingType: 'starting_at', basePrice: 199, estimatedDurationMinutes: 60,
    tags: ['electrician', 'repair'], imageKey: 'electrical'
  },
  {
    _id: 'demo-driver', name: 'Personal Driver', slug: 'driver-one-way',
    category: 'Driver', providerType: 'driver',
    description: 'A driver for your own car, whether it is a one-way ride or a longer plan.',
    pricingType: 'starting_at', basePrice: 399, estimatedDurationMinutes: 60,
    tags: ['driver', 'one way', 'personal car'], imageKey: 'driver'
  }
];

export const servicePhotos = {
  house: "/images/household-help.jpg",
  cleaning: "/images/home-cleaning.jpg",
  babysitting: "/images/babysitting.jpg",
  cook: "/images/home-cook.jpg",
  plumbing: "/images/plumber-worker.png",
  electrical: "/images/ac-technician.png",
  driver: "/images/personal-driver.jpg"
};

export const faqItems = [
  {
    question: 'What is Sevora?',
    answer: 'Sevora is being built to bring local home-service professionals, household help, babysitters, drivers and job opportunities together in one place.'
  },
  {
    question: 'Can I book short-duration household help or babysitting?',
    answer: 'Yes. The catalogue showcases hourly household help and babysitting as well as repairs and deep cleaning that need a longer appointment.'
  },
  {
    question: 'Which areas are shown here?',
    answer: 'The locations map highlights connected service corridors across Punjab, Chandigarh and Haryana — from Amritsar and Ludhiana through Rajpura, Patiala and Tricity down to Karnal.'
  },
  {
    question: 'How are drivers and providers verified?',
    answer: 'Drivers upload their driving licence through private encrypted-at-rest storage with binary magic-byte inspection, and platform administrators review and approve verification status.'
  },
  {
    question: 'Can I look for work on Sevora?',
    answer: 'Yes. Sevora keeps employment listings and applications separate from customer service bookings, so people can explore jobs as well as offer services.'
  }
];
