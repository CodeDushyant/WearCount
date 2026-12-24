# WearCount Express API

## Data design

Clothing details stored in MongoDB:
- `name`
- `category`
- `subcategory`
- `sleeveType`
- `color`
- `season`
- `imageUrl` and `imagePublicId` (Cloudinary image reference)

The wear counter also requires system fields: `wearCount`, `lastWorn`, and `wearHistory`. Image bytes are uploaded to Cloudinary; they are never stored in MongoDB.

## Setup

1. Install Node.js 18+ and MongoDB Atlas account.
2. In this folder run `npm install`.
3. Copy `.env.example` to `.env` and fill in your MongoDB connection string and Cloudinary cloud name, API key, and API secret.
4. Set `CLIENT_URL` to your frontend origin (for VS Code Live Server, usually `http://127.0.0.1:5500`).
5. Run `npm run dev`.
6. Test `http://localhost:5000/api/health`.

Keep `.env` private and add it to `.gitignore`. Do not put Cloudinary API secret in browser JavaScript. The backend uses Cloudinary's server-side SDK.

## API

- `GET /api/clothes` — all clothes; supports `?search=shirt&category=Shirt&subcategory=Half%20Shirt&sleeveType=Half%20Sleeve&color=Black&season=Summer`
- `POST /api/clothes` — multipart/form-data; fields `name`, `category`, `subcategory`, `sleeveType`, `color`, `season`, and file field `image`
- `PUT /api/clothes/:id` — update fields; optionally attach new `image`
- `PATCH /api/clothes/:id/wear` — increment wear count and record date
- `DELETE /api/clothes/:id` — delete MongoDB record and Cloudinary image

## Example create request

```bash
curl -X POST http://localhost:5000/api/clothes \\
  -F "name=Blue casual shirt" \\
  -F "category=Shirt" \\
  -F "subcategory=Casual Shirt" \\
  -F "sleeveType=Half Sleeve" \\
  -F "color=Blue" \\
  -F "season=Summer" \\
  -F "image=@shirt.jpg"
```
