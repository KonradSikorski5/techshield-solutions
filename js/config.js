/*
 * TechShield Solutions – site configuration
 * -----------------------------------------
 * Fill these in after you create your free Supabase project and PayPal
 * sandbox app (see README.md). Until supabaseUrl/supabaseAnonKey are set,
 * the site runs in DEMO MODE: services come from js/seed.js and orders are
 * saved only in this browser.
 *
 * The Supabase "anon" key is designed to be public. Never put the
 * "service_role" key or a PayPal secret in this file.
 */
window.TECHSHIELD_CONFIG = {
  supabaseUrl: "",          // e.g. "https://abcdefghijkl.supabase.co"
  supabaseAnonKey: "",      // Project Settings -> API -> anon public key
  paypalClientId: "test",   // replace with your PayPal *sandbox* Client ID
  currency: "USD"
};
