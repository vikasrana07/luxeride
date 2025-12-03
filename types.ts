
export type CarType = 'SUV' | 'Sedan' | 'Sports Car' | 'Convertible' | 'Luxury';
export type PaymentStatus = 'Partially Paid' | 'Fully Paid';
export type UserRole = 'user' | 'admin';

export interface Car {
  id: string;
  slug?: string;
  name: string;
  model: string;
  year: number;
  type: string;
  price_per_day: number;
  image_url: string;
  is_available: boolean;
  is_featured: boolean;
  description: string;
  min_booking_amount: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
}

export interface Booking {
  id: string;
  user_id: string;
  car: Car;
  start_date: string;
  end_date: string;
  total_price: number;
  amount_paid: number;
  payment_status: PaymentStatus;
  created_at: string;
  status: 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed';
}

export interface Review {
  id:string;
  user?: User;
  user_id: string;
  car: Car;
  rating: number;
  comment: string;
  created_at: string;
}

export interface CarRankingItem {
  carId: string;
  name: string;
  image_url: string | null;
  count: number;
}

