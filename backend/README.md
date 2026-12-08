# Sevora Backend API

The RESTful API and file upload backend for **Sevora**, built with **Node.js**, **Express.js**, **MongoDB (Mongoose)**, and **Multer**.

## Key Modules

- **Runtime:** Node.js v18+
- **Framework:** Express 4
- **Database:** MongoDB with Mongoose ODM (10 models under `src/models/`)
- **File Uploads:** Multer disk storage with binary magic-byte inspection (`uploadDriverLicense.js` and `uploadAvatar.js`)
- **Authentication:** JWT (`jsonwebtoken`) delivered via response body and cookies (`token`, `sevora_token`), verified via cookie or `Authorization: Bearer` header
- **Password Hashing:** `bcryptjs` (salt rounds: `12`)

## Quick Start (Windows / PowerShell)

```powershell
cd backend
Copy-Item .env.example .env
# Edit .env to set a strong random JWT_SECRET before starting
npm install
node src/setupDatabase.js        # Optional: creates collections and indexes
node scripts/seedServices.js     # Seeds 15 catalogue services (including Babysitting & Childcare)
node src/seedDemoData.js         # Optional: creates demo user accounts and starter records
npm run dev                      # Runs with nodemon at http://localhost:5000 (or `npm start`)
```

## Environment Variables (`backend/.env`)

See [`.env.example`](./.env.example) for the complete template:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/sevora
JWT_SECRET=replace_this_with_a_long_random_secret
NODE_ENV=development
```

> `src/server.js` intentionally rejects startup if `JWT_SECRET` is missing or left as `"replace_this_with_a_long_random_secret"`.

## Upload Storage & Security Notes

- **Private Driver Licences:** Uploaded via `POST /api/providers/me/driver-license` and stored outside static serving in `backend/private_uploads/driver_licenses/` using `crypto.randomUUID()` filenames and header magic-byte checks (`%PDF`, JPEG, PNG). Files are streamed only to the owning `driver` (`GET /api/providers/me/driver-license`) or an authenticated `admin` (`GET /api/admin/providers/:id/driver-license`).
- **Profile Avatars:** Uploaded via `POST /api/auth/me/avatar` to `backend/uploads/avatars/` after JPEG/PNG/WEBP magic-byte validation, with automatic cleanup of the previous avatar file on replacement.
- **Role & State Enforcement:** `middleware/authMiddleware.js` enforces JWT verification and role checks; `utils/workflowRules.js` enforces valid state transitions for bookings, service requests, and job applications.
