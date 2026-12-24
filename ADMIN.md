# Swiss Travel staff guide

## Try it on this computer

Start the development site, open `/admin` and choose **Open local workspace**. Create an offer, check **Publish on website**, then choose **Switch to traveler**. Open Travel offers and use **Ask about this offer**. Open the dashboard again to answer it.

This preview uses fictional accounts, browser storage and a separate catalog. Use test information only. A different browser will have separate data. Preview changes never publish online. The local option is limited to development builds on localhost and 127.0.0.1.

## Enable hosted accounts

These steps require the owner of the [existing Swiss Travel project](https://supabase.com/dashboard/project/wqogptrelcdnvatgrjol). Complete them before deploying the updated site. The previous client-side login is retired.

1. Confirm this is the agency's dedicated project. Review existing users, policies and backups before applying the setup. It uses the current public offers table, restricts its writes and adds publication controls. The customer directory includes all confirmed email users in this Auth project.
2. In [Authentication → Users](https://supabase.com/dashboard/project/wqogptrelcdnvatgrjol/auth/users), create or confirm an account with an email address you control. Verify its identity before granting access. Keep mail links, keys and credentials private.
3. Open [setup-admin.sql](supabase/setup-admin.sql). Replace `REPLACE_WITH_CONFIRMED_EMAIL` with that account's email **only in the SQL editor**. Run the complete transaction in the [SQL editor](https://supabase.com/dashboard/project/wqogptrelcdnvatgrjol/sql/new). It stops if the account cannot be identified. It also creates the customer and message tables, public website settings, and row access rules. The placeholder in Git should stay unchanged.
4. In Auth, enable email sign-in and customer signups. Set the site URL to `https://swiss-travel.vercel.app` and allow the production `/admin` and `/account` destinations, including their query strings. Staff and customers can sign in with their Swiss Travel password. Customers register at `/account?signup=1` with Gmail or another email address. For public registration, configure [production SMTP](https://supabase.com/docs/guides/auth/auth-smtp) in Supabase. The built-in email service restricts recipients to project team addresses. Keep email confirmation enabled. Optional magic links can be enabled with `VITE_EMAIL_LINKS=true` at build time.
   Supabase Auth owns sign-in credentials in `auth.users`. Confirmation triggers creation of the customer's `public.agency_customers` record. The website inbox stores messages in `public.agency_messages`. The website never asks for a Gmail password. Test registration with a non-team address, open the verification link, send a website question, reply from the staff inbox and check both accounts.
5. For [Google sign-in](https://supabase.com/docs/guides/auth/social-login/auth-google), configure a Web application in Google Cloud with the production site as an authorized JavaScript origin and the Supabase Google callback as its redirect URI. Keep the provider secret in Supabase. The sign-in page detects when Google is enabled through Auth settings.
6. To upload images, verify that the public Storage bucket named `offers` contains only public marketing images. Create the bucket if missing. Restrict it to JPEG, PNG and WebP up to 2 MB. The built-in photo gallery works without a bucket. Remove unused artwork in Storage after checking whether another offer uses it.
7. Deploy the build when ready. Sign in at `/admin` with your confirmed staff email and password, or Google with that same email. Choose **Overview → Change my password** to rotate the staff password. Check a customer account in a separate browser to verify it cannot access staff pages. Test a draft, a live offer, a favorite and a two-way message. Never use real customer information in a test.

## Daily operations

- **Overview** shows live offers, drafts, customers, and conversations awaiting a reply.
- **Offers** supports new entries, duplication, inline visibility changes, scheduled publication, photo selection, editing and deletion. Confirm each resort's current inclusions and price. The start date describes the trip. The publication date controls when a checked offer becomes visible. The end date is inclusive in Gostivar time. Stars move offers to the front of the homepage list. JSON export contains the offer records, including their image references.
- **Inbox** groups messages by customer and subject. Staff see the email supplied by verified Auth accounts. Replies stay on the website. The inbox uses Supabase Realtime while open and periodically refreshes as a fallback. Customers can use **My account → Messages** to read and respond. The quick answers come from **Website → FAQs**.
- **Customers** can start a private thread or pause and restore a customer's messaging and favorites. Pausing preserves account data. Manage staff roles and permanent Auth account removal separately as project owner. To revoke staff privileges, remove that user's row from `public.agency_staff`. Removing an Auth user cascades to that user's messages and favorites. Check retention requirements first.
- **Website** edits contact details, homepage copy and images, featured destinations, service visibility, resort ideas, daily guides, FAQs and authorized reviews. Confirm the existing WhatsApp number with the office. Street address and opening hours were left unspecified. Save each group of changes before navigating away.

Keep documents, IDs, payment details and vehicle identifiers out of the chat. A website inquiry requests information and does not confirm a reservation or insurance policy.
