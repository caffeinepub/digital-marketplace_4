# Digital Marketplace

## Current State
A fully functioning digital marketplace built on the Internet Computer with:
- Browse page with product grid, search, and category filters
- Product detail page with purchase flow
- Seller dashboard (earnings, product uploads, payouts)
- Admin control panel (product approval, seller management, sales, payout creation)
- Become a Seller registration page
- Navigation layout with Internet Identity authentication
- Dark/navy color scheme with amber/gold accents
- All currency amounts shown as "ICP"
- Login only via Internet Identity (no email login option)

## Requested Changes (Diff)

### Add
- Email admin login section on the Admin Panel (a note/alternative path explaining how admin can set up email-based access in the future, plus a visible admin PIN/password login form that validates a stored admin password)
- Attractive vibrant color scheme inspired by Indian market aesthetics (saffron/orange, deep blue, green accents) - lighter, more colorful, friendlier UI
- Indian Rupee (₹) currency formatting throughout the site
- Better visual hierarchy and friendlier UI copy for Indian audience

### Modify
- `index.css`: Update color tokens to a vibrant, warm, India-inspired palette (saffron/orange primary, deep indigo/blue background, green accents for success)
- `utils/format.ts`: Add `formatINR` function and update `formatICP` to use INR formatting with ₹ symbol
- All pages: Replace all `{formatICP(...)} ICP` with `₹{formatINR(...)}` (treating 1 unit = ₹1 at the display layer)
- `BecomeSellerPage.tsx`: Update revenue split example to use ₹ and make copy more India-friendly
- `AdminPanelPage.tsx`: Add an "Admin Email Login" info section explaining the current login method and a simple admin password login field as an alternative entry point
- `RootLayout.tsx`: Improve nav UI, more colorful branding
- Price input labels: Change from "(ICP)" to "(₹)"

### Remove
- References to "Internet Computer" in hero taglines (keep for backend transparency but tone down in marketing copy)
- Dark/gloomy aesthetic - replace with bright, energetic colors

## Implementation Plan
1. Update `index.css` with new vibrant OKLCH color tokens (saffron orange primary, warm white backgrounds on cards, deep blue/indigo base)
2. Update `utils/format.ts` - add `formatINR` that converts e8s to rupee display (divide by 100 = paise to rupee), rename internally
3. Update all 5 pages to use ₹ formatting and updated copy
4. Update `RootLayout.tsx` with improved branding and color
5. Update `AdminPanelPage.tsx` with email login info section
6. Validate and build
