// Google Play subscriptions through RevenueCat. The keys below are PUBLIC SDK keys (safe to ship in the app).
// Real purchases use the Google Play key. The Test Store key only runs in development builds, never in a release.
export const GOOGLE_API_KEY = 'goog_fCuDrpgUPujkkhEKwRENjdsIkCC';
export const TEST_API_KEY = 'test_IZdJBShihmchVXdudDqmfZEfkdh';
// App Store (iPhone) key: public 'appl_' key from RevenueCat (App Store app, product dropasize_premium in the default offering).
export const APPLE_API_KEY = 'appl_ZoglvzJIifkdrPteQozKuhZahnf';
export function createBilling(Purchases, { allowTestStore = false, ios = false } = {}) {
  let configured = false, user = null, queue = Promise.resolve();
  const store = ios ? 'Apple ID' : 'Google Play account';
  const taken = () => new Error('This ' + store + ' already has Premium on another DropASize account. Sign in to that account to use it.');
  async function run(message) {
    const { userId, action } = message;
    if (!/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(userId || '')) throw new Error('Sign in before using subscriptions.');
    if (!['status', 'purchase', 'restore'].includes(action)) throw new Error('Unknown subscription action.');
    if (!configured) {
      const apiKey = allowTestStore ? TEST_API_KEY : ios ? APPLE_API_KEY : GOOGLE_API_KEY;
      if (!apiKey) throw new Error('Premium is not available right now. Please try again later.');
      Purchases.configure({ apiKey, appUserID: userId }); configured = true; user = userId;
    }
    else if (user !== userId) { await Purchases.logIn(userId); user = userId; }
    const offerings = await Purchases.getOfferings();
    const pkg = offerings.current && offerings.current.monthly;
    let info;
    if (action === 'purchase') {
      if (!pkg) throw new Error('Premium is not available right now. Please try again later.');
      try { info = (await Purchases.purchasePackage(pkg)).customerInfo; }
      catch (e) {
        // One Play subscription = one DropASize account. Never move it to another login.
        if (['6', '7'].includes(String(e && e.code))) throw taken();
        throw e;
      }
    } else if (action === 'restore') {
      try { info = await Purchases.restorePurchases(); }
      catch (e) { if (String(e && e.code) === '7') throw taken(); throw e; }
    } else info = await Purchases.getCustomerInfo();
    const active = info.entitlements.active.premium;
    return { userId, testMode: !!allowTestStore, premium: !!active, expiresAt: active && active.expirationDate || null, price: pkg && pkg.product.priceString || null, available: !!pkg };
  }
  return message => {
    const pending = queue.then(() => run(message));
    queue = pending.catch(() => {});
    return pending;
  };
}
