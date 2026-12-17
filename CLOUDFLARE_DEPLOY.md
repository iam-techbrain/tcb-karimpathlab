# Cloudflare Workers + D1 Deployment Guide (Karim Path Lab)

## 1. Install Cloudflare CLI & OpenNext Adapter
```bash
cd e:\tcb\karimpathlab-frontend
npm install -D wrangler @opennextjs/cloudflare
```

## 2. Login to Cloudflare
```bash
npx wrangler login
```

## 3. Create Cloudflare D1 Database
```bash
npx wrangler d1 create karim-path-lab-db
```
Copy the `database_id` printed in the terminal and paste it into `wrangler.jsonc`:
```jsonc
"d1_databases": [
  {
    "binding": "DB",
    "database_name": "karim-path-lab-db",
    "database_id": "PASTE_YOUR_DATABASE_ID_HERE"
  }
]
```

## 4. Push Schema & Seed Data to D1 (Optional — Auto-Seed also runs on first request!)
```bash
npm run d1:seed
```
*(Note: Even if you skip this step, `src/lib/d1.ts` automatically creates all 7 tables and seeds initial tests, hospitals, partner labs, subscription plans, reviews, and site settings on the first request after deploy!)*

## 5. Set Admin Password Secret (Optional)
```bash
npx wrangler secret put ADMIN_PASSWORD
```

## 6. Build & Deploy to Cloudflare
```bash
npm run cf:deploy
```
