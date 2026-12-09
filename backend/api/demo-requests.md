# Demo data requests

The demo database already holds the data below, so you only need these calls on a **fresh** database (repeating a create returns 409).
Send them from an API client to `http://localhost:8080`. Set `ADMIN_EMAILS` to the admin email **before** the admin user is created.
Replace each `<PLACEHOLDER>` with the `id` returned by an earlier call. Calls marked *(admin)* need the header `X-Admin-Id: <ADMIN_USER_ID>`.

## What the demo database contains

| Record | Detail |
| --- | --- |
| Admin | `<your-admin-email>` (the email listed in `ADMIN_EMAILS`) |
| Demo Customer (seller) | `demo.customer@uncg.edu` |
| Demo Buyer | `buyer.demo@uncg.edu` |
| Demo Vendor, vendor Spartan Tech Exchange | `vendor.demo@uncg.edu`, 2 products with stock |
| Demo Applicant (verified, no vendor) | `applicant.demo@uncg.edu` |
| Pending application Campus Bakes | `bakery.demo@uncg.edu` |
| Meetup locations | Student Union Lobby, Library Front Desk |
| Reviews | one 5/5 on a completed Spartan Tech Exchange sale |
| Abuse task | Reviews rated 1/5 from `critic.demo@uncg.edu` on the Throwaway Notebooks vendor created an open SERIAL_BAD_REVIEWER task |
| Categories | Textbooks, Electronics, Furniture, Clothing |

## 1. Users

Every user needs a `.edu` email and must be verified before buying or selling.

`POST /api/users`
```json
{ "email": "<admin .edu email>", "displayName": "Admin", "bio": "" }
```
Save the id as `<ADMIN_USER_ID>`. Create the other users the same way, then for each one:

`POST /api/users/<USER_ID>/verify-edu` (no body)

## 2. Categories and meetup locations *(admin)*

`POST /api/categories`
```json
{ "name": "Textbooks" }
```
`POST /api/meetup-locations`
```json
{ "name": "Student Union Lobby", "description": "Busy and well lit, open daily", "active": true }
```

## 3. A vendor with products

`POST /api/vendor-applications`
```json
{
  "userId": "<VENDOR_USER_ID>", "businessName": "Spartan Tech Exchange", "businessDescription": "Used campus electronics",
  "whatSelling": "Calculators and accessories", "licensesHeld": "None", "desiredSellingLocation": "Student Union",
  "teamSize": 2, "studentId": "900000001"
}
```
`PUT /api/vendor-applications/<APPLICATION_ID>/approve` *(admin)*, then read the vendor id from `GET /api/vendors`.

`POST /api/products`
```json
{
  "actorId": "<VENDOR_USER_ID>", "vendorId": "<VENDOR_ID>", "title": "TI-84 Plus Calculator", "description": "Refurbished and tested",
  "price": 65, "stockCount": 10, "categoryId": "<ELECTRONICS_CATEGORY_ID>", "photoUrls": []
}
```
Prices are whole dollars.

## 4. Customer listings

`POST /api/listings`
```json
{
  "sellerId": "<CUSTOMER_USER_ID>", "title": "Calculus Textbook", "description": "9th edition, good condition",
  "price": 40, "categoryId": "<TEXTBOOKS_CATEGORY_ID>", "photoUrls": []
}
```
`PUT /api/listings/<LISTING_ID>/approve` *(admin)* makes it LIVE. Leave one listing pending for the live approval demo.

## 5. A completed sale with a review

`POST /api/products/<PRODUCT_ID>/buy-requests`
```json
{ "buyerId": "<BUYER_USER_ID>", "quantity": 1 }
```
Then, with the `transactionId` returned by the accept call:
1. `PUT /api/buy-requests/<BUY_REQUEST_ID>/accept` with `{ "actorId": "<VENDOR_USER_ID>" }`
2. `POST /api/transactions/<TRANSACTION_ID>/meetup` with `{ "actorId": "<BUYER_USER_ID>", "meetupLocationId": "<MEETUP_ID>", "liabilityAcknowledged": false }`
3. `POST /api/transactions/<TRANSACTION_ID>/confirm-intent` with `{ "actorId": "<BUYER_USER_ID>" }`, then with the vendor's id
4. `POST /api/transactions/<TRANSACTION_ID>/confirm-sale` with the buyer's id, then with the vendor's id
5. `POST /api/transactions/<TRANSACTION_ID>/reviews` with `{ "reviewerId": "<BUYER_USER_ID>", "rating": 5, "comment": "Worked perfectly" }`

## 6. The serial bad-reviewer task (optional)

Repeat section 5 four times with one reviewer on a different vendor's product, each time with `"rating": 1`. The fourth review creates an open SERIAL_BAD_REVIEWER task (check `GET /api/admin-tasks` *(admin)*). Review-bombing needs more than 10 such reviews on one vendor and is not staged.

## 7. Customer ids used by the pages

The pages read their demo users from `static/demo-identity-customer.js` (customer and admin pages) and `static/demo-identity.js` (vendor pages). After seeding a new database, put the new user ids in those constants.
