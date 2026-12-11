# JSN English Learning (Web + Mobile Monorepo)

Unified repository for **JSN English Learning** containing:
- **Web Portal & API** (`/web`): Next.js 16 (App Router), MongoDB (Mongoose), AWS S3, Tailwind CSS
- **Mobile App** (`/mobile`): Flutter application (`jsn_english_app`)

## Quick Start with Docker

1. Copy the environment template and fill in your values:
   ```bash
   cp .env.example .env
   ```

2. Start Web + MongoDB:
   ```bash
   docker compose up -d --build
   ```
   Web portal runs on `http://localhost:3000`.

3. Optionally start the Flutter Web build alongside Web + MongoDB:
   ```bash
   docker compose --profile mobile up -d --build
   ```
   Mobile web runs on `http://localhost:8080`.

## Local Development

### Web (Next.js)
```bash
cd web
npm install
npm run dev
```

### Mobile (Flutter)
```bash
cd mobile
flutter pub get
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:3000/api
```
*(Use `http://localhost:3000/api` for iOS simulator/desktop/web, or `https://www.jsnenglishlearning.com/api` for production.)*
