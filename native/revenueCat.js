// Google Play subscriptions through RevenueCat. The keys below are PUBLIC SDK keys (safe to ship in the app).
// Real purchases use the Google Play key. The Test Store key only runs in development builds, never in a release.
export const GOOGLE_API_KEY = 'goog_fCuDrpgUPujkkhEKwRENjdsIkCC';
export const TEST_API_KEY = 'test_IZdJBShihmchVXdudDqmfZEfkdh';
export function createBilling(Purchases, { allowTestStore = false } = {}) {
  let configured = false, user = null, queue = Promise.resolve();
  async function run(message) {
    const { userId, action } = message;
    if (!/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(userId || '')) throw new Error('Sign in before using subscriptions.');
    if (!['status', 'purchase', 'restore'].includes(action)) throw new Error('Unknown subscription action.');
    if (!configured) { Purchases.configure({ apiKey: allowTestStore ? TEST_API_KEY : GOOGLE_API_KEY, appUserID: userId }); configured = true; user = userId; }
    else if (user !== userId) { await Purchases.logIn(userId); user = userId; }
    const offerings = await Purchases.getOfferings();
    const pkg = offerings.current && offerings.current.monthly;
    let info;
    if (action === 'purchase') {
      if (!pkg) throw new Error('Premium is not available right now. Please try again later.');
      info = (await Purchases.purchasePackage(pkg)).customerInfo;
    } else info = action === 'restore' ? await Purchases.restorePurchases() : await Purchases.getCustomerInfo();
    const active = info.entitlements.active.premium;
    return { userId, testMode: !!allowTestStore, premium: !!active, expiresAt: active && active.expirationDate || null, price: pkg && pkg.product.priceString || null, available: !!pkg };
  }
  return message => {
    const pending = queue.then(() => run(message));
    queue = pending.catch(() => {});
    return pending;
  };
}
