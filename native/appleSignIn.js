// Sign in with Apple (iPhone only). The page makes the nonce and sends its SHA-256 here;
// we return Apple's identity token and the page swaps it for a Supabase session.
export async function appleSignIn(msg) {
  let AA;
  try { AA = require('expo-apple-authentication'); } catch { return { error: 'unavailable' }; }
  try {
    if (!(await AA.isAvailableAsync())) return { error: 'unavailable' };
    const cred = await AA.signInAsync({
      requestedScopes: [AA.AppleAuthenticationScope.FULL_NAME, AA.AppleAuthenticationScope.EMAIL],
      nonce: String(msg.nonce || ''),
    });
    if (!cred.identityToken) return { error: 'No token from Apple. Please try again.' };
    return { idToken: cred.identityToken, firstName: (cred.fullName && cred.fullName.givenName) || '' };
  } catch (e) {
    if (e && e.code === 'ERR_REQUEST_CANCELED') return { cancelled: true };
    return { error: String((e && e.message) || 'Apple sign-in failed. Please try again.').slice(0, 200) };
  }
}
