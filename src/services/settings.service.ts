import { supabase } from '@/api/supabase';
import { AppError } from '@/types/app-error';
import type { RestaurantSettings } from '@/types/domain';

export async function getSettings(): Promise<RestaurantSettings> {
  const { data, error } = await supabase
    .from('restaurant_settings')
    .select('*')
    .limit(1)
    .maybeSingle();
  if (error) throw new AppError('SETTINGS_LOAD_FAILED', error.message);
  if (!data) throw new AppError('SETTINGS_MISSING', 'Restaurant settings are not configured.');
  return {
    restaurantName: data.restaurant_name,
    logoUrl: data.logo_url,
    phone: data.phone,
    address: data.address,
    googleReviewUrl: data.google_review_url,
    gstNumber: data.gst_number,
    taxPercentage: Number(data.tax_percentage),
    currency: data.currency,
    whatsappEnabled: data.whatsapp_enabled,
  };
}
