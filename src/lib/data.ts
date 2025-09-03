import {
  Apple,
  Beef,
  Milk,
  Cookie,
  Sandwich,
  IceCream,
  Package,
  CupSoda,
  Pill,
  LayoutGrid,
  Printer,
} from 'lucide-react';

export type Product = {
  id: number;
  name: string;
  price: number;
  category: 'Fresh Produce' | 'Bakery' | 'Food' | 'Pharmacy' | 'Dairy' | 'Meat & Seafood' | 'Frozen Foods' | 'Packaged Foods' | 'Beverages' | 'Non-food & Pharmacy' | 'Print';
  shop: string;
  image: string;
  'data-ai-hint': string;
};

export const categories = ['All', 'Fresh Produce', 'Meat & Seafood', 'Dairy', 'Bakery', 'Deli', 'Frozen Foods', 'Packaged Foods', 'Beverages', 'Non-food & Pharmacy', 'Print'] as const;

export const categoryDetails = [
  { name: 'All', icon: LayoutGrid },
  { name: 'Fresh Produce', icon: Apple },
  { name: 'Meat & Seafood', icon: Beef },
  { name: 'Dairy', icon: Milk },
  { name: 'Bakery', icon: Cookie },
  { name: 'Deli', icon: Sandwich },
  { name: 'Frozen Foods', icon: IceCream },
  { name: 'Packaged Foods', icon: Package },
  { name: 'Beverages', icon: CupSoda },
  { name: 'Non-food & Pharmacy', icon: Pill },
  { name: 'Print', icon: Printer },
] as const;


export const products: Product[] = [
  {
    id: 1,
    name: 'Organic Bananas',
    price: 1.29,
    category: 'Fresh Produce',
    shop: 'FreshMart',
    image: 'https://picsum.photos/400/300?random=1',
    'data-ai-hint': 'fruit banana',
  },
  {
    id: 2,
    name: 'Margherita Pizza',
    price: 12.99,
    category: 'Food',
    shop: 'Pizza Palace',
    image: 'https://picsum.photos/400/300?random=2',
    'data-ai-hint': 'pizza food',
  },
  {
    id: 3,
    name: 'Pain Reliever (Aspirin)',
    price: 5.49,
    category: 'Pharmacy',
    shop: 'HealthFirst',
    image: 'https://picsum.photos/400/300?random=3',
    'data-ai-hint': 'medicine pharmacy',
  },
  {
    id: 4,
    name: 'Whole Wheat Bread',
    price: 3.99,
    category: 'Bakery',
    shop: 'Bakery Bliss',
    image: 'https://picsum.photos/400/300?random=4',
    'data-ai-hint': 'bread bakery',
  },
  {
    id: 5,
    name: 'Chicken Burger',
    price: 8.5,
    category: 'Food',
    shop: 'Burger Barn',
    image: 'https://picsum.photos/400/300?random=5',
    'data-ai-hint': 'burger sandwich',
  },
  {
    id: 6,
    name: 'Allergy Medicine',
    price: 15.99,
    category: 'Pharmacy',
    shop: 'HealthFirst',
    image: 'https://picsum.photos/400/300?random=6',
    'data-ai-hint': 'allergy pills',
  },
  {
    id: 7,
    name: 'Fresh Orange Juice',
    price: 4.5,
    category: 'Beverages',
    shop: 'FreshMart',
    image: 'https://picsum.photos/400/300?random=7',
    'data-ai-hint': 'juice orange',
  },
  {
    id: 8,
    name: 'Vegetable Stir-fry',
    price: 10.5,
    category: 'Food',
    shop: 'Healthy Bites',
    image: 'https://picsum.photos/400/300?random=8',
    'data-ai-hint': 'vegetable asian',
  },
  {
    id: 9,
    name: 'Vitamin C Gummies',
    price: 9.99,
    category: 'Pharmacy',
    shop: 'Wellness Corner',
    image: 'https://picsum.photos/400/300?random=9',
    'data-ai-hint': 'vitamins supplements',
  },
  {
    id: 10,
    name: 'Greek Yogurt',
    price: 2.79,
    category: 'Dairy',
    shop: 'Dairy Delights',
    image: 'https://picsum.photos/400/300?random=10',
    'data-ai-hint': 'yogurt dairy',
  },
  {
    id: 11,
    name: 'Sushi Platter',
    price: 22.0,
    category: 'Food',
    shop: 'Sushi Central',
    image: 'https://picsum.photos/400/300?random=11',
    'data-ai-hint': 'sushi fish',
  },
  {
    id: 12,
    name: 'Digital Thermometer',
    price: 12.49,
    category: 'Pharmacy',
    shop: 'HealthFirst',
    image: 'https://picsum.photos/400/300?random=12',
    'data-ai-hint': 'medical equipment',
  },
  {
    id: 13,
    name: 'Xerox Copy',
    price: 0.1,
    category: 'Print',
    shop: 'PrintWorks',
    image: 'https://picsum.photos/400/300?random=16',
    'data-ai-hint': 'document paper',
  },
  {
    id: 14,
    name: 'Passport Size Photo',
    price: 5.0,
    category: 'Print',
    shop: 'PrintWorks',
    image: 'https://picsum.photos/400/300?random=17',
    'data-ai-hint': 'passport photo',
  },
];

export const mockUserData = {
  browsingHistory: 'organic vegetables, whole wheat bread, almond milk, vegan cheese',
  pastPurchases: 'avocado, quinoa, kombucha, gluten-free pasta',
};
