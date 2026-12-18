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
   npm run seed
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
- `contactNumber`: String, required; 7–15 digits with optional country code and standard phone formatting.
- `websiteLink`: String, required; valid URL beginning with HTTP or HTTPS.
- `isVerified`: Boolean, defaults to `false` (Needs Review); existing records without this field are treated as unverified.
- `dateAdded`: Date, automatically set by the server.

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

The four categories are Women's Rights, Government Schemes, Helplines and Support Organizations. Each resource requires a description, contact number and website link. Visitors are encouraged to follow the source link and confirm current information with the original government department or organisation. The portal is an information directory; it does not authenticate external websites automatically, guarantee that every listing is current, provide legal advice or replace emergency services.

The seed script preserves existing database records. Starter examples without valid contact numbers are skipped until a verified number is supplied, so no contact details are invented to satisfy the required-field validation.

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

These changes update the homepage presentation and documentation. They do not add automated fraud detection, third-party website verification, or a new database verification-status workflow.
"# women-awareness-portal-1-" 
