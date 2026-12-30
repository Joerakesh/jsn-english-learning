This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Web portal and mobile compatibility

The original deployed Flutter app uses `https://www.jsnenglishlearning.com/api`. Do not change or redirect this base path: existing installations cannot be updated immediately. The new website (public site, admin interface, student portal and CBT pages) calls `/api/v2/*`. Unchanged endpoints share one implementation; legacy and web test routes explicitly select different authorization policies via `lib/server/test-access.ts`.

### Website routes

- `/` – public landing page; `/courses` – public course overview; existing about, contact, gallery, pricing and YouTube pages are retained.
- `/portal` – authenticated student dashboard; `/portal/courses` – course requests, unit filters and tests; `/portal/materials` – study materials; `/portal/history` – own results and orders.
- `/portal/take-test/:id`, `/portal/test-result/:resultId`, `/portal/test-review/:resultId` – distraction-free assessment pages. Old browser links redirect to the new routes.
- Administrators continue using `/admin/dashboard` and the existing admin pages.

The same host preserves the current session cookie and avoids DNS/CORS changes. Both namespaces use the same database, JWT session and test results.

### Legacy compatibility contract

| Existing Flutter endpoint | Behavior |
| --- | --- |
| POST /api/auth/login | Original `auth_token` cookie and `user.id` response |
| GET /api/auth/me | Original user and access properties retained |
| GET /api/tests | Active test array without questions |
| GET /api/tests/:id | Original question fields, excluding correct answers |
| POST /api/tests/submit | Accepts original `testId`, `userId`, and `answers`; session determines student identity, 201 returns resultId/score/totalMarks/details |
| GET /api/tests/results/:resultId | Original populated result and answer review; owner/admin only |
| GET /api/tests/:id/download?withAnswers=true/false | Raw PDF response, same permission policy as listing/detail |
| GET /api/announcements?active=true | Active announcement array |
| GET /api/user/dashboard?userId=:id | Original orders and testResults response **requires a valid cookie** |

Legacy accounts with the old `access.tests=true` flag and no explicit course grants retain access to active tests. Students with no legacy or course grant may access only explicitly non-premium tests in the legacy API. Once any course is assigned or revoked, explicit course permissions apply in both APIs; this prevents revocation bypass. The web namespace always requires active course grants (admins are exempt). Existing `examType` values are supported for tests without a courseCode; no destructive migrations are needed. Admins can manage course assignments in Course Access and legacy feature grants in Users.

**Known app limitation:** release v2.0.1's history and order requests send a user ID but omit the session cookie entirely. Returning private student data based only on an ID is unsafe. These requests now receive 401 without a session rather than exposing data. Until a future Flutter release attaches the saved cookie, students can view history and orders in the web portal. Login, listing, taking tests, submitting, answer review, announcements and PDF downloads use the existing mobile cookie contract.

### Validation and release checklist

- Run `npm ci`, `npm run test:compat` (Node 22.18+ or Node 24), and `npm run build` with the project's normal environment variables.
- For anonymous HTTP checks on a local production build, use `npm start -- -p 3137` followed by `node tests/http-smoke.mjs` in a second terminal. These checks verify public pages, login redirects and rejection of unauthenticated protected API requests.
- Deploy a preview first using the same database **schema** (prefer a separate sanitized staging database). Test an existing legacy-granted account, a student with explicit course grants, a revoked student, and an administrator.
- Confirm login cookie, test list/detail, correct-answer withholding, submission, review and both PDF modes against the actual installed APK. Verify the web portal's course access requests and admin approvals. Verify unauthenticated and cross-user result/history requests are denied.
- Keep the current domain and existing database/JWT environment configuration unchanged. Do not rotate the JWT key or bulk-assign courses as part of this release.
