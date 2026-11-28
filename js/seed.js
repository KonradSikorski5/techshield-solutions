/*
 * Service catalog. This is the single source of truth for the services:
 * supabase/seed.sql is generated from it (node tools/make-seed.js), and the
 * site falls back to it in demo mode. Prices are in cents.
 */
window.TS_SEED_SERVICES = [
  {
    slug: "virus-malware-protection",
    name: "Virus & Malware Protection Setup",
    category: "Device Security",
    icon: "shield",
    price_cents: 4900,
    billing: "one_time",
    duration_min: 60,
    short_desc: "We install and set up trusted antivirus protection and run a full scan of your device.",
    description: "A TechShield specialist connects with you remotely, removes any unwanted or fake security programs, installs reputable antivirus protection, turns on automatic updates, and runs a full scan. We explain every warning in plain language so you know what to do if something pops up later.",
    keywords: "virus protection antivirus malware scan infected pop ups slow computer"
  },
  {
    slug: "device-security-checkup",
    name: "Device Security Checkup",
    category: "Device Security",
    icon: "search",
    price_cents: 3900,
    billing: "one_time",
    duration_min: 45,
    short_desc: "A full review of one phone, tablet or computer to find and fix security problems.",
    description: "We check your device for missing updates, weak settings, risky apps, unknown accounts and privacy settings that share too much. You get a short written report of what we found and what we fixed together during the session.",
    keywords: "checkup check up security problems review audit updates settings phone tablet laptop"
  },
  {
    slug: "password-safety-setup",
    name: "Password Safety & Manager Setup",
    category: "Accounts & Passwords",
    icon: "key",
    price_cents: 4500,
    billing: "one_time",
    duration_min: 60,
    short_desc: "Set up a password manager and replace weak or reused passwords on your key accounts.",
    description: "We help you choose and install a password manager, move your important accounts into it, and replace weak or reused passwords on email, banking and shopping accounts. We go at your pace and make sure you can log in on your own before we finish.",
    keywords: "password help password manager forgot passwords weak reused accounts login"
  },
  {
    slug: "two-step-verification",
    name: "Two-Step Verification Setup",
    category: "Accounts & Passwords",
    icon: "lock",
    price_cents: 2900,
    billing: "one_time",
    duration_min: 30,
    short_desc: "Add a second layer of protection to your email, bank and social media logins.",
    description: "Two-step verification stops most account takeovers even when a password is stolen. We turn it on for up to five of your most important accounts, set up backup codes, and show you exactly what to expect when you log in.",
    keywords: "two factor 2fa mfa two-step verification code text authenticator account security"
  },
  {
    slug: "parental-controls-setup",
    name: "Parental Controls Setup",
    category: "Family Safety",
    icon: "family",
    price_cents: 5900,
    billing: "one_time",
    duration_min: 60,
    short_desc: "Age-appropriate filters, screen-time limits and app approvals for your child's device.",
    description: "We configure the built-in parental controls on your child's phone, tablet or computer: content filters, screen-time schedules, app purchase approvals, location sharing and communication limits. We walk you through how to adjust them as your child grows.",
    keywords: "parental controls kids children screen time filters family link device tracking location"
  },
  {
    slug: "family-protection-bundle",
    name: "Family Device Protection Bundle",
    category: "Family Safety",
    icon: "home",
    price_cents: 14900,
    billing: "one_time",
    duration_min: 150,
    short_desc: "Security setup and parental controls for up to four family devices in one visit.",
    description: "Our most complete one-time package. We secure up to four devices in your household with antivirus protection, updates and strong passwords, then set up parental controls on the children's devices. Saves over 25% compared to booking each service separately.",
    keywords: "family bundle household multiple devices kids parental controls antivirus package deal"
  },
  {
    slug: "scam-awareness-session",
    name: "Scam & Phishing Awareness Session",
    category: "Education",
    icon: "alert",
    price_cents: 3500,
    billing: "one_time",
    duration_min: 45,
    short_desc: "A friendly one-on-one lesson on spotting scam calls, texts and emails.",
    description: "We show you real examples of the scams that target people today: fake tech-support calls, delivery texts, bank impersonation and phishing emails. You leave knowing the warning signs and exactly what to do if you are ever unsure.",
    keywords: "scam phishing fraud fake emails texts calls seniors training lesson awareness"
  },
  {
    slug: "home-wifi-security",
    name: "Home Wi-Fi Security Setup",
    category: "Home Network",
    icon: "wifi",
    price_cents: 5500,
    billing: "one_time",
    duration_min: 45,
    short_desc: "Secure your router with a strong password, updated firmware and a guest network.",
    description: "Your router is the front door to every device in your home. We help you change the default admin password, update the firmware, switch on modern encryption, and create a separate guest network for visitors and smart devices.",
    keywords: "wifi wi-fi router internet home network password guest network"
  },
  {
    slug: "data-backup-setup",
    name: "Data Backup Setup",
    category: "Device Security",
    icon: "cloud",
    price_cents: 4900,
    billing: "one_time",
    duration_min: 45,
    short_desc: "Automatic backups so your photos and files are safe if a device is lost or hacked.",
    description: "We set up automatic cloud or external-drive backups for your photos, contacts and documents, and test a restore with you so you know it works. Backups are your best protection against ransomware and lost devices.",
    keywords: "backup photos files cloud ransomware lost phone restore storage"
  },
  {
    slug: "new-device-setup",
    name: "New Device Setup & Security",
    category: "Device Security",
    icon: "device",
    price_cents: 5900,
    billing: "one_time",
    duration_min: 75,
    short_desc: "Set up a new phone, tablet or computer securely and move your information over.",
    description: "Got a new device? We help you set it up the safe way: updates, screen lock, account sign-in, security settings and transferring your contacts, photos and apps from your old device.",
    keywords: "new phone new computer setup transfer data move contacts iphone android laptop"
  },
  {
    slug: "techshield-care-monthly",
    name: "TechShield Care Plan",
    category: "Subscription Plans",
    icon: "heart",
    price_cents: 1499,
    billing: "monthly",
    duration_min: 30,
    short_desc: "Monthly security checkup plus unlimited questions by phone or email for one person.",
    description: "Peace of mind every month. Includes one 30-minute remote security checkup per month, unlimited help by phone or email, and alerts about new scams. Cancel any time with 24 hours' notice.",
    keywords: "subscription monthly plan ongoing support membership care senior help"
  },
  {
    slug: "techshield-family-care-monthly",
    name: "TechShield Family Care Plan",
    category: "Subscription Plans",
    icon: "family",
    price_cents: 2499,
    billing: "monthly",
    duration_min: 45,
    short_desc: "Monthly checkups for up to five family devices, including parental control updates.",
    description: "Ongoing protection for the whole household. Includes a monthly remote checkup for up to five devices, parental control adjustments, unlimited help by phone or email, and scam alerts. Cancel any time with 24 hours' notice.",
    keywords: "subscription monthly family plan kids parental controls ongoing membership"
  }
];
