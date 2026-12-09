# Spartan Marketplace

## Team Members
- Daryl Carter (Customer and SysAdmin actors)
- Jonathan Hardeman III (Provider/Vendor actor)

## Description
Spartan Marketplace is a campus-only marketplace web app where students buy and sell with each other in person. There is no in-app payment: purchases are arranged through in-site messaging and paid for face-to-face. It gives students a safer, campus-scoped alternative to general marketplace apps, with vendor vetting, admin moderation and on-campus meetup safety.

Anyone can browse and search customer listings and vendor products. Accounts need a campus `.edu` email, and actions such as buying, listing, reviewing and applying to become a vendor require a verified account.

**How this build works.** The backend is a Spring Boot REST API with a PostgreSQL database (Neon). The web pages are plain HTML and JavaScript (`fetch`) served by the same application, so there is no separate front-end build. Login with Google is not built: a user switcher in the page header ("Acting as") stands in for it, and admin actions use an admin account whose email is listed in the `ADMIN_EMAILS` setting.

## App Functions (as implemented)
1. **Customer**
    1. Profile: sign up with a `.edu` email, verify it, view and edit the profile.
    2. Browse and search listings and vendor products by text, category and price, with sorting. No account is needed to browse.
    3. Details: listing and product detail pages with price, stock, vendor and reviews.
    4. Request to Buy a vendor product or start a purchase on a customer listing; the vendor accepts or rejects.
    5. Create individual listings, which go live after admin review; mark them sold.
    6. Choose a meetup location (or an own spot with a liability acknowledgement), confirm the meetup and the sale, and chat with the other party.
    7. Review a completed vendor purchase and report a transaction.
2. **Provider (Vendor):** apply to become a vendor and manage products (pages in `backend/api/src/main/resources/static`: `vendor-apply.html`, `vendor-products.html`).
3. **SysAdmin**
    1. Review vendor applications; restrict or ban accounts.
    2. Moderate new listings; hide or restore a vendor's products.
    3. Moderate reports and delete reviews; resolve the tasks the system creates automatically for review-bombing (more than 10 bad reviews on a vendor in 24 hours) and serial bad reviewers (more than 3 from one user in a week).
    4. View usage statistics.

## Project Folders
| Folder | Contents |
| --- | --- |
| `backend/api` | Spring Boot application: `controller`, `service`, `repository`, `entity`, `dto` and `exception` packages, `README.md` (use case to code map), `demo-requests.md`, `postman-collection.json` |
| `backend/api/src/main/resources/static` | The web pages and their JavaScript (customer, admin and vendor pages) |
| `frontend` | The Milestone 2 clickable prototype with mock data (kept for reference; not used by the running app) |
| `database` | `schema.sql` |
| `docs` | Requirements (SRS), UML class diagram, test plan, demo steps, ideas |
| `team` | Team member pages |

## Run it
Requires JDK 21+. Set the database connection from the environment (never commit it):
```bash
cd backend/api
export SPRING_DATASOURCE_URL="<your-connection-string>"
export ADMIN_EMAILS="<admin .edu email>"
./mvnw spring-boot:run
```
Then open http://localhost:8080/index.html. Sample data for a fresh database is described in `backend/api/demo-requests.md`. Live API: https://spartan-marketplace-api.onrender.com

## Documentation
- Requirements: `docs/SpartanMarketplaceSRS.md`
- Class diagram: `docs/UML-class-diagram.md`
- Test plan and demo scenario: `docs/test-plan.md` (Word version of the steps: `docs/demo-steps.docx`)
- Use cases mapped to pages and code: `backend/api/README.md`
