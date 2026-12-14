
/* ===== EDITABLE SETTINGS ===== */
const SITE_CONFIG = {
  promo: {
    enabled: true,
    id: 'fish-fry',          // change when you change the promotion, so visitors see the new one
    delayMs: 1000,           // wait before showing (6000 = 6 seconds)
    frequency: 'always',     // 'session' (once per visit), 'daily' (once a day) or 'always' (every page load)
    startDate: '', endDate: '', // optional, 'YYYY-MM-DD'
    image: 'fish',           // a built-in photo name, or a full image URL
    imageAlt: 'Fried fish plate with hush puppies and toast',
    eyebrow: 'Friday special',
    heading: 'Friday Fish Fry',
    description: 'Walleye or catfish, $16.99. Join us on Friday at 2327 Kishwaukee St.',
    primary:   { label: 'See Weekly Specials', href: '#food', tab: 'specials' },
    secondary: { label: 'Call 779-423-1808', href: 'tel:+17794231808' }
  },
  form: {
    // FormSubmit emails each message to this inbox. The first submission from the live site
    // sends an activation email to that address; click its link once.
    endpoint: 'https://formsubmit.co/ajax/tntsrockford@gmail.com',
    timeoutMs: 15000
  }
};

export default SITE_CONFIG;
