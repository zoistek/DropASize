import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { can } from './capabilities';
import { supabase } from './supabase';

// Server-side switches (public.app_config). The paywall only shows on iPhone when the server says so
// AND purchases are available — so while paywall_enabled_ios is false, no price, button or upgrade prompt appears.
export function usePaywallEnabled(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (Platform.OS !== 'ios' || !can('purchases')) return;
    let live = true;
    supabase
      .from('app_config')
      .select('value')
      .eq('key', 'paywall_enabled_ios')
      .maybeSingle()
      .then(({ data }) => live && setOn(data?.value === true));
    return () => {
      live = false;
    };
  }, []);
  return on;
}
