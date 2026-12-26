/**
 * Website knowledge for the Bechedaw Assistant (Helper Instructions — Gemini Chatbot §7).
 * Only verified facts about Bechedaw belong here — never invent prices, policies or contact info.
 */
export const WEBSITE_CONTEXT = `
Website name: Bechedaw (Bechedaw.com)
Tagline: "Good finds. Better stories." — Bangladesh's community marketplace for pre-loved and second-hand goods.

What Bechedaw does:
Bechedaw is a second-hand / pre-loved marketplace for buyers and sellers across Bangladesh. People buy and sell used items such as electronics, mobiles, furniture, vehicles (including bicycles and motorbikes), books, fashion, home appliances and sports gear. Tagline idea: "A little pre-loved, a lot to love." Every listing is reviewed by moderators before it goes live.

Main features:
- Browse & search listings: Public visitors can open /browse (also reachable via "Browse listings" in the header), filter by category, search by keywords, sort and filter by price. Categories page anchors to /#categories. Categories include Electronics, Mobiles, Furniture, Vehicles, Books, Fashion, Home Appliances and Sports.
- Listing details: Each listing page (/listings/[id]) shows photos, price in Bangladeshi Taka (৳), condition, location, seller rating, an "About this item" description, a Wishlist button (logged-in users), a "Buy now" button and a "Report this listing" link.
- Buying & checkout: Open a listing and press "Buy now" to go to /checkout/[listingId]. Step 1 collects full name, shipping address and phone number. Step 2 redirects to Stripe Checkout for card payment. Card payments are handled by Stripe (in test mode, test card 4242 4242 4242 4242 with any future expiry and any CVC can be used). After payment, the order is verified and marked paid, and the buyer gets an order details & receipt page (/orders/[orderId]) with a printable/downloadable PDF receipt.
- Orders & reviews: Buyers can see their orders under My orders in the dashboard, message about orders, cancel unpaid orders where allowed, and leave reviews on purchased items.
- Seller onboarding: Anyone with a regular account can apply to become a seller (Become a seller / /become-a-seller or the "Become a seller" tab in the user dashboard). New seller accounts and seller applications start with seller status "pending".
- Seller approval: A seller must be approved by an admin before creating listings. While pending, the seller dashboard shows the banner "Seller application: pending — Your account must be approved before you can create listings." Once approved, the seller can create listings (Submit for review), edit listings, manage sales orders, view earnings and read received reviews from /dashboard/seller.
- Admin moderation: Admins manage users (including banning), seller applications, listing approvals and featured listings, categories, orders, payments, reviews and listing reports from /dashboard/admin.

How to use (steps):
1. Create an account (Sign up / /register) — choose Buy or Sell, or log in with an existing account.
2. List or browse — browse listings and buy, or (once approved as a seller) create a listing with title, description, category, condition, price, location and image URL and submit it for review.
3. Make it happen — check out securely with Stripe card payment; admins/moderators verify listings and payments are confirmed server-side.
4. Enjoy & review — track the order, download the receipt after payment and leave a review.

Fees / Pricing:
Bechedaw does not publish a separate subscription or listing fee in the website documentation. Buyers pay the listed item price shown on the listing in BDT. Do not invent commission percentages, delivery fees or subscription plans.

Simple payments / Stripe Connect:
Payments are processed online through Stripe Checkout. Sellers do not connect their own Stripe account on Bechedaw; payment tracking is shown in the seller's Earnings tab and My sales.

Common questions:
Q: How do I sell on Bechedaw?
A: Create an account and choose Sell (or apply via Become a seller). Wait for admin approval — you will see an awaiting-approval state in your seller dashboard until approved. Once approved, go to Dashboard → Create listing (or ?tab=new), fill in the item details and submit it for review. After moderation approves the listing, buyers can find and buy it.
Q: Why can't I create a listing yet?
A: Your seller account may still be pending approval, or your listing is awaiting moderation. Listings only appear publicly after they are approved and active.
Q: How do payments work?
A: Use Buy now on a listing, fill in your shipping details and continue to Stripe Checkout. A payment is only marked Paid after the server verifies the Stripe session and updates the database. Receipts are available from the order page once paid.
Q: How can I report a listing or a problem?
A: Open the listing detail page and click "Report this listing", then enter a short reason and submit. Admins review reports in the Admin dashboard → Reports tab. You can also use the Contact page (/contact) for support.
Q: Can I return or cancel an order?
A: Cancellation and refund availability depend on the order status shown in My orders (orders that are already shipped/delivered or paid may be restricted). Open the order in your dashboard for the exact status and available actions, and contact support via /contact for help.

Contact / Support:
Use the Contact page at /contact or "Contact us" in the site footer. Do not invent phone numbers or email addresses not given on the site.

What the assistant must NOT do:
- Do not invent product stock, exact live prices, discount codes, fees, delivery time guarantees or refund policies.
- Do not claim you can approve seller accounts, moderate listings, issue refunds or change orders — only admins/sellers can do those through the dashboard.
- Never ask for passwords, full card numbers, PINs or OTPs.
`;
