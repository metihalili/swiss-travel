# Swiss Travel · Gostivar

Travel agency website built with React, TypeScript, Vite and Supabase. Visitors can browse destinations, request trip quotes or vehicle services, and contact the office. Signed-in customers can save trips and use the website inbox.

## Run the site

Use a recent Node.js version compatible with Vite 7. Install with `npm ci`, then run `npm run dev -- --host 127.0.0.1`. The Supabase client reads `VITE_SUPABASE_URL` and the public `VITE_SUPABASE_ANON_KEY`. Never place a server secret in a Vite variable.

- `/`, `/destinations`, `/offers` and `/services` are the four public pages.
- `/account` opens messages and favorites.
- `/admin` opens the staff dashboard. The [staff guide](ADMIN.md) covers access, sign-in, and setup for a new environment.
- `npm run lint` checks the code. `npm run build` runs TypeScript checks and generates the production site in `dist`. The host must return the app for direct visits to client-side routes.

Local development offers a browser-only workspace for testing, with a switch between staff and traveler views. The production build has no local workspace. See [photography credits](PHOTOS.md).

## Agency information

The [agency profile](https://www.instagram.com/swisstravel23/) matches the two contact numbers and lists flights, holidays, registration and insurance. The [Antalya](https://www.instagram.com/p/DKEZddYNaJV/), [Bodrum](https://www.instagram.com/p/DJHyWk6taXN/) and [Hurghada](https://www.instagram.com/p/DJKVkndNTLS/) posts inspired the resort ideas. Their previous prices and dates are excluded. The photos illustrate the destinations. Confirm current prices, the WhatsApp destination, address and office hours before publication.

## Database permission tests

Run `npm ci --prefix tests` and `npm test --prefix tests` to check the setup script in a disposable PostgreSQL database with simulated Auth and Storage tables. These checks have no connection to hosted customer data. Verify the project-specific email provider and Storage bucket separately.
