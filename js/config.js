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
  supabaseUrl: "https://orajshnsceuqndganfxp.supabase.co",
  supabaseAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9yYWpzaG5zY2V1cW5kZ2FuZnhwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4OTExOTAsImV4cCI6MjExMTQ2NzE5MH0.PD_kjQFxBaCnitg5ybFBA9OEbne56aOXfEpxckBgOu0", // public anon key (safe to publish; protected by Row Level Security)
  paypalClientId: "test",   // replace with your PayPal *sandbox* Client ID
  currency: "USD"
};
