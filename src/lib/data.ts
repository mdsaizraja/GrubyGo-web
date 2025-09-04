
import {
  Pizza,
  Sandwich,
  Soup,
  Fish,
  Utensils,
  Grape
} from 'lucide-react';

export const foodCategories = [
  { name: 'Pizza', icon: Pizza },
  { name: 'Burgers', icon: Sandwich },
  { name: 'Indian', icon: Soup },
  { name: 'Sushi', icon: Fish },
  { name: 'Italian', icon: Utensils },
  { name: 'Salads', icon: Grape },
];


export type Restaurant = {
  id: number;
  name: string;
  cuisine: string;
  rating: number;
  deliveryTime: string;
  priceRange: '$$' | '$$$' | '$';
  image: string;
  'data-ai-hint': string;
};

export const restaurants: Restaurant[] = [
  {
    id: 1,
    name: 'Pizza Palace',
    cuisine: 'Italian',
    rating: 4.5,
    deliveryTime: '25-35 min',
    priceRange: '$$',
    image: 'https://picsum.photos/600/400?random=2',
    'data-ai-hint': 'pizza food',
  },
  {
    id: 2,
    name: 'Burger Barn',
    cuisine: 'American',
    rating: 4.2,
    deliveryTime: '20-30 min',
    priceRange: '$$',
    image: 'https://picsum.photos/600/400?random=5',
    'data-ai-hint': 'burger sandwich',
  },
  {
    id: 3,
    name: 'Sushi Central',
    cuisine: 'Japanese',
    rating: 4.8,
    deliveryTime: '30-40 min',
    priceRange: '$$$',
    image: 'https://picsum.photos/600/400?random=11',
    'data-ai-hint': 'sushi fish',
  },
   {
    id: 4,
    name: 'Curry House',
    cuisine: 'Indian',
    rating: 4.6,
    deliveryTime: '35-45 min',
    priceRange: '$$',
    image: 'https://picsum.photos/600/400?random=18',
    'data-ai-hint': 'indian curry',
  },
  {
    id: 5,
    name: 'The Green Bowl',
    cuisine: 'Salads',
    rating: 4.9,
    deliveryTime: '15-25 min',
    priceRange: '$$',
    image: 'https://picsum.photos/600/400?random=19',
    'data-ai-hint': 'healthy salad',
  },
  {
    id: 6,
    name: 'Pasta Perfection',
    cuisine: 'Italian',
    rating: 4.7,
    deliveryTime: '30-40 min',
    priceRange: '$$$',
    image: 'https://picsum.photos/600/400?random=20',
    'data-ai-hint': 'italian pasta',
  },
    {
    id: 7,
    name: 'Taco Town',
    cuisine: 'Mexican',
    rating: 4.4,
    deliveryTime: '25-35 min',
    priceRange: '$',
    image: 'https://picsum.photos/600/400?random=21',
    'data-ai-hint': 'mexican taco',
  },
    {
    id: 8,
    name: 'Wok Works',
    cuisine: 'Chinese',
    rating: 4.3,
    deliveryTime: '30-40 min',
    priceRange: '$$',
    image: 'https://picsum.photos/600/400?random=22',
    'data-ai-hint': 'chinese food',
  },
];
