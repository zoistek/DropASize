import type { PurchasesPackage } from 'react-native-purchases';
import { can } from './capabilities';
import { REVENUECAT_IOS_KEY } from './config';
import { supabase } from './supabase';

// App Store subscription through RevenueCat (entitlement "premium"). Loaded lazily: Expo Go and
// builds without an iOS key never touch the native module. The server stays the source of truth:
// RevenueCat's webhook writes premium_status, and AI limits read only that.

type RC = typeof import('react-native-purchases').default;
let rc: RC | null = null;
let userId: string | null = null;

async function ready(uid: string): Promise<RC> {
  if (!can('purchases')) throw new Error('unavailable');
  if (!rc) {
    rc = (require('react-native-purchases') as typeof import('react-native-purchases')).default;
    rc.configure({ apiKey: REVENUECAT_IOS_KEY, appUserID: uid });
    userId = uid;
  } else if (userId !== uid) {
    await rc.logIn(uid);
    userId = uid;
  }
  return rc;
}

export async function monthlyOffer(uid: string): Promise<{ pkg: PurchasesPackage; price: string } | null> {
  const p = await ready(uid);
  const pkg = (await p.getOfferings()).current?.monthly;
  return pkg ? { pkg, price: pkg.product.priceString } : null;
}

// Returns false if the member cancelled the Apple sheet.
export async function buy(uid: string, pkg: PurchasesPackage): Promise<boolean> {
  const p = await ready(uid);
  try {
    const { customerInfo } = await p.purchasePackage(pkg);
    return !!customerInfo.entitlements.active.premium;
  } catch (e) {
    if ((e as { userCancelled?: boolean }).userCancelled) return false;
    throw e;
  }
}

export async function restore(uid: string): Promise<boolean> {
  const p = await ready(uid);
  return !!(await p.restorePurchases()).entitlements.active.premium;
}

// Waits (up to ~10 s) for the webhook to tell the server, so the higher limits apply straight away.
export async function waitForServerPremium(tries = 10): Promise<boolean> {
  for (let i = 0; i < tries; i++) {
    const { data } = await supabase.rpc('my_premium');
    if (data === true) return true;
    await new Promise((r) => setTimeout(r, 1000));
  }
  return false;
}
