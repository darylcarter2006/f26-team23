**Project Name:** Spartan Marketplace  
**Version:** 1.0  
**Date:** 2026-12-09  
**Purpose:** Verify that every Customer, Provider and SysAdmin use case works from the browser through the API to the Neon database, and give a short scenario for the 8-minute final demo.

## Actors
- Provider P: a vendor who sells stocked products and answers buy requests (Demo Vendor, Spartan Tech Exchange).
- Customer C: a .edu-verified student who browses, buys, sells, reviews and reports (Demo Customer is the seller, Demo Buyer is the buyer).
- SysAdmin A: platform staff whose email is listed in ADMIN_EMAILS (the admin user).

## Use Cases
Shown live (about 4.5 minutes of the shared 8): 1 to 6. Mentioned in one line each: 7 to 19. All scenarios can be run in any order against the seeded demo data. Use the **Acting as** menu in the page header to switch between Demo Customer, Demo Buyer and Demo Vendor (it stands in for the Google login described in the README).

#### 1. Customer: US-2 — Browse and search listings and products (shown live)
1. Customer C1 opens http://localhost:8080/index.html and sees listings and vendor products from the database.
2. C1 selects the Textbooks category; only textbooks remain.
3. C1 types "lamp" in the search box and presses Enter; only the desk lamp remains.
4. C1 sets a maximum price and chooses Price: Low to High; the results are sorted by price.
5. C1 searches for "zzzz" and sees "No listings match your filters."

#### 2. Customer: US-3 — View listing and product details (shown live)
1. Customer C1 clicks the TI-84 Plus Calculator card; the product page shows price, stock, vendor, status and the 5/5 review.
2. C1 opens http://localhost:8080/product.html?id=bogus and sees "Product not found." with a link home.

#### 3. Customer: US-5 — Create an individual listing (shown live)
1. Customer C1 opens Create Listing, leaves the title blank, enters price -5 and submits; an inline validation message appears.
2. C1 fills in a real title, description, price and category and submits; the page shows "Listing submitted for review".
3. C1 opens the link; the listing shows status PENDING_REVIEW. The home page does not show it yet.

#### 4. SysAdmin: US-32 — Moderate new listings (shown live)
1. SysAdmin A1 opens Listing Review and sees the new listing in the queue.
2. A1 clicks Approve; the listing leaves the queue.
3. A1 reloads the home page; the approved listing now appears.

#### 5. Customer: US-4 — Request to Buy (shown live)
1. Customer C1 switches to Demo Buyer, opens the Scientific Calculator and sends a Request to Buy for quantity 1; a success message appears.
2. C1 switches to Demo Vendor and opens My Transactions; the request is listed as PENDING.
3. The vendor clicks Accept; a transaction is created.
4. C1 switches back to Demo Buyer; My Transactions shows an ACTIVE transaction.

#### 6. Customer: US-8 — Choose a safe meetup location (shown live)
1. Customer C1 (Demo Buyer) opens the ACTIVE transaction, picks Student Union Lobby and clicks Save meetup.
2. C1 clicks Confirm meetup; Demo Vendor clicks Confirm meetup on the same transaction.
3. Both sides click Confirm sale; the transaction status changes to COMPLETED.

#### 7. Customer: US-7 — Review after an interaction (one-line mention)
1. Customer C1 (Demo Buyer) opens the COMPLETED transaction, chooses 4 / 5, adds a comment and clicks Post review.
2. The review appears on the product page; posting a second review for the same transaction is refused with a clear message.

#### 8. Customer: US-9 — Report a chat or transaction (one-line mention)
1. Customer C1 types a reason in the Report box of a transaction and clicks Report; a confirmation appears.
2. SysAdmin A1 opens Reports and sees the report with status PENDING.

#### 9. SysAdmin: US-34 — Moderate reports and reviews (one-line mention)
1. SysAdmin A1 opens Reports, filters by PENDING and clicks Reviewed on the report; its status changes.
2. A1 scrolls to All reviews and clicks Delete on a review; it disappears after a refresh.

#### 10. Customer: US-1 — Create and manage a profile (one-line mention)
1. Customer C1 opens Profile, changes the bio and clicks Save changes; the change is still there after a refresh.
2. C1 creates a new profile with a non-.edu email and sees a clear error; with a .edu email the profile is created.
3. C1 clicks Verify .edu email; the profile shows the email as verified.

#### 11. Customer: US-6 — Mark a listing as sold (one-line mention)
1. Customer C1 (Demo Customer) opens My Listings and clicks Mark as sold on a LIVE listing.
2. The status changes to SOLD and the listing no longer appears on the home page.

#### 12. SysAdmin: US-31 — Restrict or ban an account (one-line mention)
1. SysAdmin A1 opens Users and clicks Restrict on a customer; the status badge changes to RESTRICTED.
2. A1 clicks Restore; the status returns to ACTIVE. Admin accounts show no status buttons.

#### 13. SysAdmin: US-33 — Hide or restore a vendor's products (one-line mention)
1. SysAdmin A1 opens Vendors and clicks Hide products on Throwaway Notebooks; a message shows how many products were hidden.
2. The home page no longer shows that vendor's product. A1 clicks Restore products and it returns.

#### 14. SysAdmin: US-35 and US-36 — Automatic review-bombing and serial bad-reviewer detection (one-line mention)
1. SysAdmin A1 opens Tasks; an open "Serial bad reviewer" task is listed with its details.
2. A1 clicks Resolve; the task leaves the Open filter. Review-bombing (more than 10 bad reviews in 24 hours) uses the same page and is not staged in the demo data.

#### 15. SysAdmin: US-37 — View usage statistics (one-line mention)
1. SysAdmin A1 opens Statistics and sees total users, signups, pending listings, pending vendor applications, open tasks and the most active categories and vendors.

#### 16. SysAdmin: US-30 — Review vendor applications (one-line mention)
1. SysAdmin A1 opens Vendor Applications and sees the pending application from Campus Bakes.
2. A1 clicks Approve (or Reject); the application status changes and an approved application creates a vendor.

#### 17. Provider: US-20 — Apply to become a Vendor (one-line mention)
1. Customer C1 (Demo Applicant) opens Become a Vendor, fills in the business name, what they are selling, the team size and student ID, and clicks Submit Application.
2. The application is saved as pending, C1 stays a Customer, and the SysAdmin sees it on Vendor Applications.

#### 18. Provider: US-23 — Publish and manage products (one-line mention)
1. Provider P1 (Demo Vendor, Spartan Tech Exchange) opens Vendor Products and sees the vendor's current products with price and stock.
2. P1 adds a product with a title, price in whole dollars, stock count and category, and clicks Add Product.
3. P1 clicks Edit on a product, changes the price or stock, and saves; the home page shows the new values.

#### 19. Provider: US-24 — Accept or reject a Request to Buy (one-line mention)
1. Customer C1 (Demo Buyer) clicks Request to Buy on a vendor product.
2. P1 opens My Transactions, sees the request under "Requests to buy my products", and clicks Accept (or Reject).
3. Accept creates a transaction and reduces stock; Reject releases the held stock.

## CROSS-CUTTING TEST SCENARIOS (Non-Functional Requirements)

### Performance Requirements

**Scenario P1: Browse results return in under 2 seconds**
- **Setup:** Server running with the seeded demo data
- **Steps:**
  1. Request http://localhost:8080/api/listings and http://localhost:8080/api/products 10 times each with curl and record the total time.
  2. Open the home page and filter by category.
- **Expected Outcome:** At least 95% of requests finish within 2 seconds.
- **Measured result (2026-12-09, curl against http://localhost:8080, 10 requests each):** listings 0.49 to 0.66 s, products 0.32 to 0.34 s. All requests were under 2 seconds.

**Scenario P2: Admin statistics load in under 2 seconds**
- **Setup:** Server running; admin logged in as the demo admin
- **Steps:**
  1. Open the Statistics page 10 times and record how long the numbers take to appear.
- **Expected Outcome:** The tiles and tables appear within 2 seconds each time.
- **Measured result (2026-12-09, curl against http://localhost:8080/api/statistics, 10 requests):** 0.47 to 0.53 s, under 2 seconds.

### Security & Privacy Requirements

**Scenario S1: Only admins can use admin endpoints**
- **Setup:** A customer id is known (Demo Customer)
- **Steps:**
  1. Send GET http://localhost:8080/api/statistics with the header X-Admin-Id set to the Demo Customer's id.
  2. Repeat with the admin's id.
- **Expected Outcome:** The customer receives 403 with a clear message; the admin receives 200 with the statistics.

**Scenario S2: A restricted account cannot take write actions**
- **Setup:** A throwaway customer exists and the admin is available
- **Steps:**
  1. SysAdmin A1 restricts the throwaway customer on the Users page.
  2. The throwaway customer tries to create a listing or send a Request to Buy.
  3. A1 restores the account.
- **Expected Outcome:** The write action is refused with 403 while the account is restricted, and works again after it is restored.

### Usability Requirements

**Scenario U1: Errors are clear and never a blank page**
- **Setup:** Server running
- **Steps:**
  1. Submit a listing with a blank title; then stop the server and click Apply Filters on the home page.
- **Expected Outcome:** The form shows the server's validation message; the home page shows "Cannot reach the server. Is the application running?"

**Scenario U2: Empty results and unknown ids show a message**
- **Setup:** Server running
- **Steps:**
  1. Search for "zzzz" on the home page.
  2. Open listing.html?id=bogus and product.html?id=bogus.
- **Expected Outcome:** The home page shows an empty-state message; the detail pages show "not found" with a link home.

## Demo Data Checklist

Create this data once (see `backend/api/demo-requests.md`) before the demo.

| Record | Detail |
| --- | --- |
| Admin user (ADMIN role) | <your-admin-email>, the email listed in ADMIN_EMAILS |
| Demo Customer (seller, verified) | demo.customer@uncg.edu |
| Demo Buyer (verified) | buyer.demo@uncg.edu |
| Demo Vendor with vendor Spartan Tech Exchange and 2 products with stock | vendor.demo@uncg.edu |
| Demo Applicant (verified, no vendor yet) | applicant.demo@uncg.edu |
| Pending vendor application Campus Bakes | bakery.demo@uncg.edu |
| 2 meetup locations | Student Union Lobby, Library Front Desk |
| 1 completed vendor transaction with a 5/5 review | Buyer and Spartan Tech Exchange |
| Throwaway vendor with completed transactions rated 1/5 by one reviewer | throwaway.vendor@uncg.edu and critic.demo@uncg.edu |
| An open SERIAL_BAD_REVIEWER admin task | created automatically by that reviewer's 1/5 reviews |
| Categories, live listings and pending listings | created through the API earlier |
