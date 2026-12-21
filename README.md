# Women Awareness Portal

A MERN Stack portal for discovering information about women's rights, government schemes, helplines and support organizations. Visitors can browse without an account; an administrator can securely manage resources.

## Stack
React + Vite, React Router, Node.js, Express, MongoDB, Mongoose, bcryptjs, JWT and Fetch API.

## Structure
- `client/` — React public pages and protected admin interface
- `server/` — Express REST API, Mongoose models, authentication and seed script

## Run locally
1. Install Node.js 18+ and have MongoDB local or Atlas ready.
2. Backend:
   ```bash
   cd server
   npm install
   ```
   Copy `.env.example` to `.env` and set `MONGO_URI`, a strong `JWT_SECRET`, and admin credentials.
   ```bash
   npm run seed:resources
   npm run dev
   ```
3. Frontend, in another terminal:
   ```bash
   cd client
   npm install
   ```
   Copy `.env.example` to `.env`, set `VITE_API_URL=http://localhost:5000/api`, then:
   ```bash
   npm run dev
   ```
4. Visit `http://localhost:5173`. API health: `http://localhost:5000/api/health`.

## Environment variables
Backend: `PORT`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`, `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
Frontend: `VITE_API_URL`.
Never commit `.env` or `node_modules`.

## Admin
There is no public registration. The seed script creates the admin once using `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`. If the email already exists, it does not overwrite the account. Use a unique strong password in deployment.

## Resource schema and formats
- `title`: String, required, 3–150 characters.
- `category`: String, required; one of Women's Rights, Government Schemes, Helplines, Support Organizations.
- `description`: String, required, minimum 20 characters, maximum 5,000.
- `contactNumber`: Optional. Accepts a 10-digit Indian mobile number beginning with 6–9, optionally prefixed by `+91` with or without a space. Helpline codes and other symbols are rejected.
- `helplineNumber`: Optional. Accepts only numeric helpline codes containing 2–8 digits. Missing or empty values are allowed.
- `email`: Optional; trimmed, lowercased and validated when supplied.
- `websiteLink`: Optional when an official website is unavailable; if supplied, it must be a valid HTTP or HTTPS URL no longer than 2,048 characters.
- `isVerified`: Boolean, defaults to `false` (Needs Review); existing records without this field are treated as unverified.
- `dateAdded`: Date, automatically set by the server.

Older MongoDB documents do not need an email or helpline-field migration; missing optional fields remain valid. Previously stored short helpline codes in `contactNumber` are displayed as helplines and will be saved in the separate field when that resource is next edited. Contact numbers are optional so a resource can be listed without inventing unpublished contact details. All seeded resources are unverified until an administrator checks the current source.

## API
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | API health |
| POST | `/api/auth/login` | Public | Admin login |
| GET | `/api/resources` | Public | List; optional `search` and `category` query |
| GET | `/api/resources/:id` | Public | Resource details |
| POST | `/api/resources` | Admin JWT | Add resource |
| PUT | `/api/resources/:id` | Admin JWT | Update resource |
| PATCH | `/api/resources/:id/verification` | Admin JWT | Set `isVerified` to a Boolean |
| DELETE | `/api/resources/:id` | Admin JWT | Delete resource |

Protected requests require `Authorization: Bearer YOUR_TOKEN`.
New and edited resources remain unverified until an administrator explicitly verifies them. Public resource listings and details include the verification status.

## Admin resource workflow
The admin overview is at `/admin`; use `/admin/resources` to manage entries. Selecting a resource title opens `/admin/resources/:id`, where the full record, verification status and available dates are displayed. The details page links back to the table and to the edit form.

Verification and unverification require an administrator to review the resource details in a confirmation dialog and select the explicit confirmation checkbox before the existing authenticated verification endpoint is called.

## Insert-only resource seeding
The seed script includes at least ten reference resources in each of the four categories. It checks for an existing title in the same category (case-insensitive) before inserting and never updates or deletes an existing resource. It continues to create the administrator only when that email does not already exist. Seeded resources default to `Needs Review`; review their current rules, local availability, contacts and links before marking them verified.

`npm run seed` writes to the database selected by `MONGO_URI`. Do not run it against production until you have reviewed the records it will add, backed up the database, and obtained the required approval. There is no automatic production migration or destructive seeding step.

## Resource API examples
After signing in, use the returned token for admin-only requests:

```http
POST /api/resources
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json
```

```json
{
  "title": "Sample women’s support resource",
  "category": "Helplines",
  "description": "A verified source description with enough detail to explain the service and how to access it.",
  "contactNumber": "+91 9876543210",
  "helplineNumber": "181",
  "email": "support@example.org",
  "websiteLink": "https://www.ncw.gov.in/other-useful-helplines/"
}
```

`email`, `contactNumber`, `helplineNumber` and `websiteLink` may be omitted or empty when the source does not publish them. Contact numbers must be 10-digit Indian mobiles with optional `+91`; helpline numbers must contain 2–8 digits. Example update body:

```json
{
  "contactNumber": "+91 9876543210",
  "helplineNumber": "1930",
  "email": "contact@example.com",
  "websiteLink": "https://example.org/help"
}
```

The public resource list accepts `search` and `category` query parameters; search matches titles, descriptions, contact and helpline numbers, emails and websites. Duplicate titles within the same category return HTTP `409`.

## Postman
Import `postman_collection.json`. Set collection variable `baseUrl` to `http://localhost:5000/api`. Run Admin Login first; the script stores the JWT token. Use the returned resource `_id` for details, update and delete requests.

## Deployment
Create a MongoDB Atlas database, deploy the server to a Node-compatible host, and deploy the Vite client as a static site. Configure environment variables in each host dashboard. Set `CLIENT_URL` to the frontend origin and `VITE_API_URL` to the deployed backend URL ending in `/api`.

## Responsible information verification
Seed entries are starter examples, not guaranteed current advice. Before publishing, manually verify each description, eligibility condition, telephone number, scheme detail and link on the linked official government or organization source. Never publish AI-generated contact details without independent verification. This portal is informational and is not an emergency response service.

## AI usage log — personalize before submission
1. Prompt: “Create Mongoose schemas and Express CRUD endpoints for an awareness-resource portal.” Review: checked field constraints, category enum and API responses.
2. Prompt: “Add bcrypt password hashing and JWT protection to admin-only write routes.” Review: tested public reads and rejected unauthenticated/invalid-token writes.
3. Prompt: “Create React resource search, category filters and an admin CRUD dashboard.” Review: tested navigation, field validation, search, filtering and CRUD in the browser.

## Submission screenshots
Capture Home, Resources List, Resource Details, Admin Dashboard and Add Resource pages.

## Problem identification
Information about women's rights, government schemes, helplines and support organisations is available from government departments and service organisations, but it can be spread across multiple websites and presented in different formats. Visitors may have difficulty locating the right information, comparing details or identifying the original source. Some online pages may also be outdated, unofficial or misleading; fraudulent websites can misuse users' trust or personal information. This does not mean that existing official websites are unreliable. The project complements them by providing a simpler starting point for discovery.

## Proposed solution
Women Awareness Portal is a centralised, searchable information directory with two roles:
- **Visitor:** browse resources without signing in, search by title, filter by category and open resource details.
- **Administrator:** sign in and add, edit or delete resource records so the directory can be maintained.

The four categories are Women's Rights, Government Schemes, Helplines and Support Organizations. Each resource requires a description; contact number, email and website are optional when a source does not publish them. Visitors are encouraged to follow the source link and confirm current information with the original government department or organisation. The portal is an information directory; it does not authenticate external websites automatically, guarantee that every listing is current, provide legal advice or replace emergency services.

The seed script preserves existing database records and inserts only missing entries. Resources without a source-verified phone or email keep those fields blank; none of the seed entries are marked verified automatically.

## Problem-to-feature mapping
| Problem | Project response |
|---|---|
| Information is spread across many sources | Organise resources into four categories in one directory |
| Users have difficulty finding relevant information | Search by title and filter by category |
| Users need to inspect the original source | Display the resource website link when supplied |
| Resource details can change | Allow an authenticated administrator to update or remove records |
| Unofficial or fraudulent pages may mislead users | Encourage source checking; admins should check sources before adding entries |

## What was updated in this version
- Added a **The Real-World Need** section to the home page explaining scattered information, uncertain information and changing details.
- Added an **Our Proposed Solution** section describing the centralised directory, search/filter features, admin management and source links.
- Updated the information-safety notice to clarify that visitors must confirm current details with the original organisation and that the portal is not an emergency-response service.
- Added this problem identification, proposed solution and problem-to-feature mapping to the README.

This project includes manually administered verification status; it does not automatically verify third-party websites or detect fraud. Seeded records remain unverified until reviewed by an administrator.
"# women-awareness-portal-1-" 
"# Capstone-Women-Awareness-Portal" 
