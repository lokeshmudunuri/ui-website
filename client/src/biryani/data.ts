export type ProductId = 'chicken' | 'mutton';

export type Ingredient = {
  image: string;
  x: number;
  y: number;
  width: number;
  angle: number;
  depth: 0 | 1 | 2;
  mobile?: boolean;
};

export type Product = {
  id: ProductId;
  name: string;
  shortName: string;
  featureTitle: [string, string];
  price: number;
  image: string;
  description: string;
  ingredients: Ingredient[];
};

export type Category = 'Biryanis' | 'Kebabs' | 'Sides' | 'Drinks';

export type Dish = {
  name: string;
  price: number;
  description: string;
  category: Category;
  image: string;
  overview: boolean;
};

export type Review = {
  order: number;
  rating: number;
  text: string;
};

const ING = '/assets/biryani';

export const BRAND = {
  name: 'BIRYANI',
  cuisine: 'DUM BIRYANI',
  palette: {
    yellow: '#FFB627',
    red: '#E74C3C',
    cream: '#FFF1D6',
    espresso: '#241815',
  },
  headline: ['FULLY', 'LOADED'],
  copy: ['Slow-cooked in dum.', 'Layered with saffron.', 'Served to crave.'],
  navigation: [
    { label: 'Home', href: '#home' },
    { label: 'Menu', href: '#menu' },
    { label: 'About', href: '#about' },
    { label: 'Location', href: '#location' },
  ],
  find: { label: 'Find us', href: '#location' },
  cta: { label: 'Explore menu', href: '#menu' },
  sticker: ['SLOW', 'COOKED'],
  menuIntro: 'Our favourite biryanis, kebabs and more. Slow-cooked and loaded.',
  menuHeading: ['THE', 'MENU'] as const,
} as const;

export const priceLabel = (price: number) => `₹${price}`;

const BASE_INGREDIENTS: Ingredient[] = [
  { image: `${ING}/ing-mint.svg`, x: 6, y: 55, width: 9, angle: -20, depth: 1 },
  { image: `${ING}/ing-mint.svg`, x: 87, y: 27, width: 10, angle: -22, depth: 1, mobile: true },
  { image: `${ING}/ing-chilli.svg`, x: 70, y: 63, width: 9, angle: 28, depth: 1, mobile: true },
  { image: `${ING}/ing-onion.svg`, x: 74, y: 31, width: 7, angle: 75, depth: 0 },
  { image: `${ING}/ing-onion.svg`, x: 31, y: 67, width: 7, angle: -30, depth: 0 },
  { image: `${ING}/ing-rice.svg`, x: 32, y: 15, width: 6, angle: 23, depth: 0 },
  { image: `${ING}/ing-chilli.svg`, x: 0, y: 95, width: 17, angle: -28, depth: 2 },
  { image: `${ING}/ing-mint.svg`, x: 95, y: 101, width: 25, angle: -28, depth: 2 },
];

export const PRODUCTS: Product[] = [
  {
    id: 'chicken',
    name: 'Chicken Dum Biryani',
    shortName: 'Chicken Dum',
    featureTitle: ['CHICKEN', 'DUM BIRYANI'],
    price: 349,
    image: `${ING}/chicken-biryani.webp`,
    description: 'Saffron rice, tender chicken and crispy onions, sealed on dum.',
    ingredients: [
      ...BASE_INGREDIENTS,
      { image: `${ING}/ing-saffron.svg`, x: 26, y: 16, width: 10, angle: -27, depth: 1, mobile: true },
      { image: `${ING}/ing-staranise.svg`, x: 81, y: 17, width: 10, angle: -20, depth: 1, mobile: true },
      { image: `${ING}/ing-staranise.svg`, x: 31, y: 69, width: 7, angle: 17, depth: 1 },
    ],
  },
  {
    id: 'mutton',
    name: 'Mutton Dum Biryani',
    shortName: 'Mutton Dum',
    featureTitle: ['MUTTON', 'DUM BIRYANI'],
    price: 429,
    image: `${ING}/mutton-biryani.webp`,
    description: 'Slow-cooked mutton, aged basmati and warm whole spices.',
    ingredients: [
      ...BASE_INGREDIENTS,
      { image: `${ING}/ing-chilli.svg`, x: 26, y: 15, width: 11, angle: -17, depth: 1, mobile: true },
      { image: `${ING}/ing-mint.svg`, x: 81, y: 17, width: 9, angle: -24, depth: 1, mobile: true },
      { image: `${ING}/ing-staranise.svg`, x: 30, y: 69, width: 8, angle: 24, depth: 1 },
      { image: `${ING}/ing-onion.svg`, x: 78, y: 73, width: 7, angle: 35, depth: 0 },
    ],
  },
];

export const CATEGORIES: Category[] = ['Biryanis', 'Kebabs', 'Sides', 'Drinks'];

export const DISHES: Dish[] = [
  {
    name: 'Chicken Dum Biryani',
    price: 349,
    description: 'Saffron rice, tender chicken and crispy onions, sealed on dum.',
    category: 'Biryanis',
    image: `${ING}/chicken-biryani.webp`,
    overview: true,
  },
  {
    name: 'Mutton Dum Biryani',
    price: 429,
    description: 'Slow-cooked mutton, aged basmati and warm whole spices.',
    category: 'Biryanis',
    image: `${ING}/mutton-biryani.webp`,
    overview: true,
  },
  {
    name: 'Veg Dum Biryani',
    price: 279,
    description: 'Garden vegetables, saffron rice and fresh mint.',
    category: 'Biryanis',
    image: `${ING}/veg-biryani.webp`,
    overview: true,
  },
  {
    name: 'Tandoori Chicken',
    price: 319,
    description: 'Charred yoghurt-marinated chicken with smoked spices.',
    category: 'Kebabs',
    image: `${ING}/tandoori-chicken.webp`,
    overview: true,
  },
  {
    name: 'Paneer Tikka',
    price: 289,
    description: 'Griddled paneer, peppers and smoky chaat masala.',
    category: 'Kebabs',
    image: `${ING}/paneer-tikka.webp`,
    overview: false,
  },
  {
    name: 'Dal Makhani',
    price: 249,
    description: 'Black lentils simmered slow with butter and cream.',
    category: 'Sides',
    image: `${ING}/dal-makhani.webp`,
    overview: false,
  },
  {
    name: 'Naan Basket',
    price: 99,
    description: 'Butter-brushed tandoori naan, warm from the clay oven.',
    category: 'Sides',
    image: `${ING}/naan-basket.webp`,
    overview: true,
  },
  {
    name: 'Mango Lassi',
    price: 129,
    description: 'Thick Alphonso mango yoghurt, chilled and creamy.',
    category: 'Drinks',
    image: `${ING}/mango-lassi.webp`,
    overview: true,
  },
  {
    name: 'Masala Chai',
    price: 69,
    description: 'Kulhad chai brewed with ginger, cardamom and clove.',
    category: 'Drinks',
    image: `${ING}/masala-chai.webp`,
    overview: true,
  },
];

export const ABOUT = {
  title: ['Loved by', 'Locals'] as const,
  rating: 4.8,
  products: [
    { name: ['Chicken', 'Biryani'] as const, image: `${ING}/chicken-biryani.webp`, alt: 'Chicken Dum Biryani' },
    { name: ['Mutton', 'Biryani'] as const, image: `${ING}/mutton-biryani.webp`, alt: 'Mutton Dum Biryani' },
  ],
  reviews: [
    { order: 9, rating: 5, text: 'Best biryani in town. Fragrant rice and every grain separate.' },
    { order: 8, rating: 5, text: 'The mutton fell off the bone. Raita and salan were spot on.' },
    { order: 7, rating: 5, text: 'Slow-cooked flavour in every bite. That handi is the real deal.' },
    { order: 6, rating: 5, text: 'Ordered the chicken dum biryani twice this week. No regrets.' },
    { order: 5, rating: 4, text: 'Generous portions and seriously good value.' },
    { order: 4, rating: 5, text: 'The saffron rice and crispy onions are next level.' },
    { order: 3, rating: 5, text: 'Loved the spicy salan with the cooling raita.' },
    { order: 2, rating: 4, text: 'Quick service and properly dum-cooked biryani.' },
    { order: 1, rating: 5, text: 'The chicken was perfectly seasoned and so tender.' },
  ] as Review[],
  disclosure: 'Demo rating and fictional reviews',
};

export const LOCATION = {
  demo: true,
  name: 'BIRYANI',
  address: {
    street: '12 Charminar Road',
    city: 'Hyderabad',
    region: 'Telangana',
    postalCode: '500002',
    country: 'India',
  },
  hours: ['Monday – Sunday', '11:00 – 23:00'],
  directionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=' +
    encodeURIComponent('Charminar Road, Hyderabad, Telangana 500002, India'),
  disclosure: 'Demo concept · sample address and hours',
  social: ['Instagram', 'Facebook'] as const,
};

export const HERO_PRELOAD = [
  `${ING}/chicken-biryani.webp`,
  `${ING}/mutton-biryani.webp`,
  `${ING}/ing-mint.svg`,
  `${ING}/ing-chilli.svg`,
  `${ING}/ing-staranise.svg`,
  `${ING}/ing-onion.svg`,
  `${ING}/ing-saffron.svg`,
  `${ING}/ing-rice.svg`,
];
