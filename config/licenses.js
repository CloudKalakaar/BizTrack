/**
 * Application & License Configuration
 * Add authorized shop hashes and Gmail IDs here.
 */

const APP_CONFIG = {
  version: "1.1.0",
  appName: "BizTrack",
  tagline: "Track better. Manage Smarter. Grow Faster.",
  announcement: ""
};

const LICENSED_USERS = [
  {
    // Key: ADMIN-CTRL-MSTR-2026
    keyHash: "c888465bab417d963b9fe910ee1ae9f2b591cb18356d2c88fec938751ddc4a9c",
    role: "admin",
    gmail: "admin@shopmanager.com",
    name: "Master Admin",
    addedOn: "2026-11-30"
  },
  {
    // Key: SHOP-DEMO-TEST-2026
    keyHash: "d2b7dcc9f15c0e60c98cafef19a8dc91ac982be01c83c11fd6cf60cee5a1c5c7",
    role: "shop",
    gmail: "demo@shopmanager.com",
    shopName: "Urban Style Boutique",
    shopType: "clothing",
    plan: "pro",
    addedOn: "2026-11-30"
  }
];
