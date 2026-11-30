# AmiSankalp backend

```
backend/
├── package.json
├── .env.example            copy to .env and fill in
├── scripts/
│   └── seed.js             npm run seed -> sample campaigns
└── src/
    ├── server.js           connects DB, starts server, graceful shutdown
    ├── app.js              express setup: security, CORS, webhook (raw body), routes, errors
    ├── config/
    │   ├── env.js          loads + validates environment variables
    │   ├── db.js           MongoDB connection
    │   ├── razorpay.js     Razorpay client
    │   ├── cloudinary.js   Cloudinary client (image storage)
    │   └── constants.js    categories, limits, upload folder
    ├── models/             Campaign, Donation (database schemas)
    ├── routes/             URL -> middleware -> controller
    │   ├── index.js
    │   ├── campaign.routes.js
    │   └── payment.routes.js
    ├── controllers/        thin: read request, call service, send response
    ├── services/           business logic (campaign CRUD, image upload/delete, orders, verify)
    ├── validators/         clean + validate incoming data
    ├── middleware/         adminAuth, upload (memory), rateLimiter, validateId, notFound, errorHandler
    └── utils/              ApiError, asyncHandler
```

Request flow: `route -> rate limit / auth -> upload -> validator -> controller -> service -> model`.
Any error thrown on the way ends in `middleware/errorHandler.js` and is sent as `{ "error": "message" }`.

## Images (Cloudinary)
1. Create a free account at cloudinary.com, then open Dashboard > Settings > API Keys.
2. Put the cloud name, API key and API secret in `.env`.
3. Admin uploads an image -> multer keeps it in memory -> `image.service.js` streams it to the
   `amisankalp/campaigns` folder (resized to max 1200px, auto quality/format) -> the URL and
   `imagePublicId` are saved on the campaign.
4. Replacing an image or deleting a campaign also deletes the old image from Cloudinary.

## Setup
```
npm install
cp .env.example .env     # then edit it
npm run seed             # optional sample data
npm run dev
```
Razorpay Dashboard > Webhooks: URL `https://YOUR-API/api/campaign-payments/webhook`, event `payment.captured`, secret = `RAZORPAY_WEBHOOK_SECRET`.

## Endpoints
| Method | Path | Who |
|---|---|---|
| GET | /api/campaigns | public (published only) |
| GET | /api/campaigns/:id | public |
| GET | /api/campaigns/admin/all | admin |
| POST | /api/campaigns | admin (multipart, optional `image`) |
| PUT | /api/campaigns/:id | admin (JSON or multipart) |
| DELETE | /api/campaigns/:id | admin |
| POST | /api/campaigns/:id/offline-donation | admin |
| POST | /api/campaign-payments/create-order | public |
| POST | /api/campaign-payments/verify | public (signature checked) |
| POST | /api/campaign-payments/webhook | Razorpay |
| GET | /api/health | public |

Admin requests send the header `x-admin-key: <ADMIN_KEY>`.

## Already have a backend?
Copy `src/` pieces in, mount `routes/campaign.routes.js` and `routes/payment.routes.js` under your existing router, and keep the webhook line (before `express.json()`) from `app.js`.
