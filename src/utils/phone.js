// Firebase Authentication has no native "phone number + password" sign-in
// method — its phone provider is SMS/OTP only, with no password. To still
// get password-based login using a phone number as the identifier, we map
// each phone number to a deterministic, internal-only pseudo-email and use
// Firebase's normal Email/Password auth under the hood. Users never see
// this address; it only exists so signInWithEmailAndPassword has something
// to authenticate against.
const PSEUDO_EMAIL_DOMAIN = 'phonelogin.local'

/** Strips everything but digits, e.g. "+91 90379-78818" -> "919037978818". */
export function normalizePhoneDigits(rawPhone) {
  return (rawPhone || '').replace(/\D/g, '')
}

/** Turns a phone number into the internal email used for Firebase Auth. */
export function phoneToPseudoEmail(rawPhone) {
  return `p${normalizePhoneDigits(rawPhone)}@${PSEUDO_EMAIL_DOMAIN}`
}

/** Reverses the mapping for display, e.g. in the sidebar's "logged in as". */
export function pseudoEmailToPhoneDisplay(email) {
  const match = (email || '').match(/^p(\d+)@phonelogin\.local$/)
  return match ? `+${match[1]}` : email || ''
}

/** True for a data field that's plausibly a phone number, for the table's call/WhatsApp buttons. */
export function looksLikePhone(value) {
  return typeof value === 'string' && normalizePhoneDigits(value).length >= 7
}

/** `tel:` link — kept close to the stored format, which `tel:` handles fine with spaces/dashes/parens. */
export function getCallHref(rawPhone) {
  return `tel:${rawPhone.trim()}`
}

/** wa.me requires digits only, country code included, no leading "+". */
export function getWhatsAppHref(rawPhone) {
  return `https://wa.me/${normalizePhoneDigits(rawPhone)}`
}
