export interface DestinationCard {
  id: string;
  name: string;
  country: string;
  region: string;
  category: 'cultural' | 'romantic' | 'nature' | 'culinary';
  tag: string;
  recommendedDays: string;
  description: string;
  budgetPerDay: number;
  currency: string;
  coordinates: { lat: number; lng: number };
  imageUrl: string;
}

export const SAVED_DESTS_STORAGE_KEY = 'tripmind_saved_dests';

export const CURATED_DESTINATIONS: DestinationCard[] = [
  {
    id: 'jaipur',
    name: 'Jaipur',
    country: 'India',
    region: 'Rajasthan',
    category: 'cultural',
    tag: 'Heritage & Forts',
    recommendedDays: '3–4 days',
    description: 'Amber Palace ramparts, Hawa Mahal & Johari Bazaar',
    budgetPerDay: 2800,
    currency: 'INR',
    coordinates: { lat: 26.9124, lng: 75.7873 },
    imageUrl: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'varanasi',
    name: 'Varanasi',
    country: 'India',
    region: 'Uttar Pradesh',
    category: 'cultural',
    tag: 'Spiritual Ghats',
    recommendedDays: '2–3 days',
    description: 'Dashashwamedh Ganga Aarti & sunrise river boats',
    budgetPerDay: 1800,
    currency: 'INR',
    coordinates: { lat: 25.3176, lng: 82.9739 },
    imageUrl: '/images/varanasi-ghats.jpg',
  },
  {
    id: 'goa',
    name: 'Goa',
    country: 'India',
    region: 'Konkan Coast',
    category: 'romantic',
    tag: 'Beaches & Coast',
    recommendedDays: '4–5 days',
    description: 'Fontainhas lanes, southern coves & coastal dining',
    budgetPerDay: 3200,
    currency: 'INR',
    coordinates: { lat: 15.2993, lng: 74.124 },
    imageUrl: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'kerala',
    name: 'Munnar & Alleppey',
    country: 'India',
    region: 'Kerala',
    category: 'nature',
    tag: 'Backwaters & Tea',
    recommendedDays: '4–6 days',
    description: 'Misty tea estates & palm-lined Vembanad cruises',
    budgetPerDay: 3500,
    currency: 'INR',
    coordinates: { lat: 9.4981, lng: 76.3388 },
    imageUrl: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'agra',
    name: 'Agra',
    country: 'India',
    region: 'Uttar Pradesh',
    category: 'cultural',
    tag: 'Mughal Heritage',
    recommendedDays: '2–3 days',
    description: 'Sunrise Taj Mahal, Agra Fort & Fatehpur Sikri',
    budgetPerDay: 2500,
    currency: 'INR',
    coordinates: { lat: 27.1751, lng: 78.0421 },
    imageUrl: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'delhi',
    name: 'New & Old Delhi',
    country: 'India',
    region: 'NCR',
    category: 'culinary',
    tag: 'Food & Monuments',
    recommendedDays: '3 days',
    description: 'Humayun’s Tomb, Qutub Minar & Chandni Chowk eats',
    budgetPerDay: 2200,
    currency: 'INR',
    coordinates: { lat: 28.6139, lng: 77.209 },
    imageUrl: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'udaipur',
    name: 'Udaipur',
    country: 'India',
    region: 'Rajasthan',
    category: 'romantic',
    tag: 'City of Lakes',
    recommendedDays: '3–4 days',
    description: 'Lake Pichola sunset boats & City Palace courtyards',
    budgetPerDay: 3100,
    currency: 'INR',
    coordinates: { lat: 24.5854, lng: 73.7125 },
    imageUrl: 'https://images.unsplash.com/photo-1615836245337-f5b9b2303f10?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'ladakh',
    name: 'Leh & Ladakh',
    country: 'India',
    region: 'Himalayas',
    category: 'nature',
    tag: 'Mountains & Passes',
    recommendedDays: '6–7 days',
    description: 'Pangong Tso glacial lake, Nubra & high passes',
    budgetPerDay: 4200,
    currency: 'INR',
    coordinates: { lat: 34.1526, lng: 77.5771 },
    imageUrl: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1000&q=80',
  },
];
