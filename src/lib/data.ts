
import {
  Apple,
  Beef,
  Pill,
  Printer,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  image: string;
  shop: string;
  'data-ai-hint': string;
};

export const products: Product[] = [
  {
    id: 1,
    name: 'Organic Bananas',
    category: 'Groceries',
    price: 1.29,
    image: 'https://picsum.photos/400/300?random=1',
    shop: 'Green Grocer',
    'data-ai-hint': 'fruit banana'
  },
  {
    id: 2,
    name: 'Margherita Pizza',
    category: 'Food',
    price: 12.99,
    image: 'https://picsum.photos/400/300?random=2',
    shop: 'Pizza Palace',
    'data-ai-hint': 'pizza food'
  },
  {
    id: 3,
    name: 'Pain Reliever (Aspirin)',
    category: 'Pharmacy',
    price: 5.49,
    image: 'https://picsum.photos/400/300?random=3',
    shop: 'HealthPlus Pharma',
    'data-ai-hint': 'medicine pharmacy'
  },
  {
    id: 4,
    name: 'Whole Wheat Bread',
    category: 'Groceries',
    price: 3.99,
    image: 'https://picsum.photos/400/300?random=4',
    shop: 'Green Grocer',
    'data-ai-hint': 'bread bakery'
  },
  {
    id: 5,
    name: 'Chicken Burger',
    category: 'Food',
    price: 8.5,
    image: 'https://picsum.photos/400/300?random=5',
    shop: 'Burger Barn',
    'data-ai-hint': 'burger sandwich'
  },
  {
    id: 6,
    name: 'Milk (1 Gallon)',
    category: 'Groceries',
    price: 4.25,
    image: 'https://picsum.photos/400/300?random=6',
    shop: "Farmer's Dairy",
    'data-ai-hint': 'milk dairy'
  },
  {
    id: 7,
    name: 'Fresh Orange Juice',
    category: 'Groceries',
    price: 3.5,
    image: 'https://picsum.photos/400/300?random=7',
    shop: 'Green Grocer',
    'data-ai-hint': 'juice orange'
  },
  {
    id: 8,
    name: 'Allergy Medicine',
    category: 'Pharmacy',
    price: 12.99,
    image: 'https://picsum.photos/400/300?random=8',
    shop: 'HealthPlus Pharma',
    'data-ai-hint': 'pills medicine'
  },
  {
    id: 9,
    name: 'Chocolate Chip Cookies',
    category: 'Groceries',
    price: 6.0,
    image: 'https://picsum.photos/400/300?random=9',
    shop: 'Sweet Treats',
    'data-ai-hint': 'cookie dessert'
  },
  {
    id: 10,
    name: 'Sushi Platter',
    category: 'Food',
    price: 18.0,
    image: 'https://picsum.photos/400/300?random=10',
    shop: 'Sushi Central',
    'data-ai-hint': 'sushi japanese'
  },
  {
    id: 11,
    name: 'Avocados (3-pack)',
    category: 'Groceries',
    price: 4.5,
    image: 'https://picsum.photos/400/300?random=11',
    shop: 'Green Grocer',
    'data-ai-hint': 'avocado vegetable'
  },
  {
    id: 12,
    name: 'Cold & Flu Syrup',
    category: 'Pharmacy',
    price: 8.99,
    image: 'https://picsum.photos/400/300?random=12',
    shop: 'HealthPlus Pharma',
    'data-ai-hint': 'syrup medicine'
  },
  {
    id: 13,
    name: 'Document Printing (B&W)',
    category: 'Print',
    price: 0.10, // Price per page
    image: 'https://picsum.photos/400/300?random=13',
    shop: 'PrintWorks',
    'data-ai-hint': 'document printing'
  },
  {
    id: 14,
    name: 'Passport Photos',
    category: 'Print',
    price: 15.99, // Price for a set
    image: 'https://picsum.photos/400/300?random=14',
    shop: 'PrintWorks',
    'data-ai-hint': 'passport photo'
  },
];

export const categories: {
  title: string;
  description: string;
  icon: LucideIcon;
  href: string;
  color: string;
  textColor: string;
}[] = [
  {
    title: 'Groceries',
    description: 'Fresh produce, dairy, pantry staples, and more.',
    icon: Apple,
    href: '/dashboard?category=Groceries',
    color: 'bg-green-500',
    textColor: 'text-white'
  },
  {
    title: 'Food',
    description: 'Order from your favorite local restaurants.',
    icon: Beef,
    href: '/dashboard?category=Food',
    color: 'bg-orange-500',
    textColor: 'text-white'
  },
  {
    title: 'Pharmacy',
    description: 'Medicines, vitamins, and personal care items.',
    icon: Pill,
    href: '/dashboard?category=Pharmacy',
    color: 'bg-blue-500',
    textColor: 'text-white'
  },
  {
    title: 'Printing',
    description: 'Documents, photos, and other printing services.',
    icon: Printer,
    href: '/print',
    color: 'bg-gray-700',
    textColor: 'text-white'
  },
];


export type Restaurant = {
  id: number;
  name: string;
  cuisine: string;
  rating: number;
  deliveryTime: string;
  priceRange: string;
  image: string;
  'data-ai-hint': string;
};

export const restaurants: Restaurant[] = [
  {
    id: 1,
    name: "The Pizza Palace",
    cuisine: "Pizza",
    rating: 4.5,
    deliveryTime: "25-35 min",
    priceRange: "$$",
    image: "https://picsum.photos/600/400?random=2",
    "data-ai-hint": "pizza food"
  },
  {
    id: 2,
    name: "Burger Barn",
    cuisine: "Burgers",
    rating: 4.2,
    deliveryTime: "20-30 min",
    priceRange: "$",
    image: "https://picsum.photos/600/400?random=5",
    "data-ai-hint": "burger sandwich"
  },
  {
    id: 3,
    name: "Curry House",
    cuisine: "Indian",
    rating: 4.8,
    deliveryTime: "30-40 min",
    priceRange: "$$$",
    image: "https://picsum.photos/600/400?random=15",
    "data-ai-hint": "curry indian"
  },
  {
    id: 4,
    name: "The Green Bowl",
    cuisine: "Salads",
    rating: 4.6,
    deliveryTime: "15-25 min",
    priceRange: "$$",
    image: "https://picsum.photos/600/400?random=16",
    "data-ai-hint": "salad healthy"
  },
    {
    id: 5,
    name: "Super Subs",
    cuisine: "Sandwiches",
    rating: 4.4,
    deliveryTime: "15-20 min",
    priceRange: "$",
    image: "https://picsum.photos/600/400?random=17",
    "data-ai-hint": "sandwich bread"
  },
  {
    id: 6,
    name: "Wok & Roll",
    cuisine: "Chinese",
    rating: 4.3,
    deliveryTime: "35-45 min",
    priceRange: "$$",
    image: "https://picsum.photos/600/400?random=18",
    "data-ai-hint": "chinese food"
  }
];

export const foodCategories = [
    { name: 'Pizza', icon: Beef },
    { name: 'Burgers', icon: Beef },
    { name: 'Indian', icon: Beef },
    { name: 'Chinese', icon: Beef },
    { name: 'Salads', icon: Apple },
    { name: 'Sandwiches', icon: Beef },
];
