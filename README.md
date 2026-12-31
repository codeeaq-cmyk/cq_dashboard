# CQ Dashboard

A read-only admin dashboard for viewing data in a Firebase/Firestore backend.
Shows five collections — `contactSubmissions`, `voiceLeads`, `demoRequests`
(the Ceeq products site's "Request a live demo" form), `tutorContacts` (the
Ceeq AI tutor's "your free time is over" form) and `voiceRateLimits` —
behind a phone number + password login, with search,
sortable columns, and a detail view for each document. Once signed in, you
stay signed in across browser restarts — no repeated logins.

The one thing it changes: a Tutor Contacts form's detail view shows the
student's free time in the Ceeq AI tutor, with a **Give unlimited access**
button (and a way to take it away). That calls the tutor's `tutorAccess`
function in its own Firebase project (`codeeaq-ai-tutor`), which checks you
are a dashboard user by reading that form with your sign-in. To try it
against the tutor's local emulators, put
`VITE_TUTOR_ACCESS_URL=http://127.0.0.1:5001/demo-ceeq/asia-south1/tutorAccess`
in `.env.local`.

Built with React + Vite, deployed to Vercel.

## 1. Firebase setup

You're using an existing Firebase project, so you just need to:

1. **Get your web app config.** In the [Firebase console](https://console.firebase.google.com/),
   open your project → gear icon → **Project settings** → scroll to
   **Your apps**. If you don't have a Web app yet, add one (`</>` icon) —
   no need to check "also set up Firebase Hosting". Copy the `firebaseConfig`
   values.
2. **Enable Email/Password sign-in.** Go to **Build → Authentication →
   Sign-in method** and enable the **Email/Password** provider.

   > **Why Email/Password for a phone-number login?** Firebase Auth's
   > built-in Phone provider is SMS/OTP-only — it has no password field, so
   > there's no way to create a "phone number + password" user through it.
   > To still get that experience, this app maps each phone number to a
   > fixed, internal-only address (`p<digits>@phonelogin.local`) and signs
   > in with that behind the scenes via the normal Email/Password provider.
   > You only ever type a phone number and password — the address above
   > never appears anywhere in the UI.
3. **Add a user for each phone number that should have access.** In
   **Authentication → Users**, click **Add user** and fill in:
   - **Email:** `p` followed by the phone number's digits only (no `+`,
     spaces, or dashes), `@phonelogin.local`
   - **Password:** whatever password that person should log in with

   Worked example — for phone number `+91 90379 78818`:

   | Field    | Value                          |
   | -------- | ------------------------------- |
   | Email    | `p919037978818@phonelogin.local` |
   | Password | *(pick anything)*                |

   That person then logs into the dashboard with phone number
   `+91 90379 78818` (or `9037978818`, or any formatting — only the digits
   matter) and the password you set.

   After creating the user, click their row and copy their **User UID**
   (you'll need it in the next step). Repeat this step for each phone
   number you want to grant access to.

4. **Grant that user access to the dashboard's data.** `request.auth != null`
   alone is *not* a safe check here — Email/Password sign-up is a public
   API tied to your project's (public) `apiKey`, so anyone could
   self-register their own account the same way. The Firestore rules
   ([rules.txt](rules.txt) in this repo, which mirrors what should be
   published in **Build → Firestore Database → Rules**) instead check for
   a matching document in a `dashboardAdmins` collection. In **Build →
   Firestore Database → Data**:
   - If it doesn't exist yet, click **Start collection**, Collection ID:
     `dashboardAdmins`.
   - **Add document**, and for the **Document ID** paste the User UID you
     copied in step 3 (don't use "Auto-ID").
   - Add any field so the document isn't empty — e.g. a string field
     `phone` set to `+91 90379 78818`, purely for your own reference; its
     value isn't checked by the rules.
   - **Save**.

   Repeat for each user from step 3. Publish [rules.txt](rules.txt) as your
   Firestore rules (paste its full contents into **Build → Firestore
   Database → Rules** and click **Publish**) if you haven't already — it
   already contains the `contactSubmissions`/`voiceLeads`/`demoRequests`/`tutorContacts`/`voiceRateLimits`
   read rules gated on this `dashboardAdmins` check, on top of the existing
   public-write rules for the contact form and voice assistant.

## 2. Local setup

```bash
npm install
cp .env.example .env
```

Fill in `.env` with the config values from step 1:

```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_FIREBASE_MEASUREMENT_ID=   # optional
```

`.env` is git-ignored — it will never be committed.

```bash
npm run dev
```

Open the printed local URL and sign in with a phone number + password you
added in step 1.3.

## 3. Deploying to Vercel

1. Push this project to a Git repo (GitHub/GitLab/Bitbucket) and import it
   in [Vercel](https://vercel.com/new). Vercel auto-detects the Vite
   framework preset — no build config changes needed.
2. Under **Project Settings → Environment Variables**, add the same six
   `VITE_FIREBASE_*` keys from your `.env` file (for Production, and
   Preview if you want preview deployments to work too).
3. Deploy. `vercel.json` in this repo already adds the rewrite rule needed
   for client-side routing (React Router) to work on refresh/direct links.
4. In the Firebase console, go to **Authentication → Settings →
   Authorized domains** and add your Vercel domain (e.g.
   `your-app.vercel.app`) so sign-in works from the deployed site.

## Project structure

```
src/
  firebase.js           Firebase app/auth/firestore init from env vars
  context/AuthContext.jsx   Auth state + login/logout
  hooks/useCollection.js    Real-time Firestore collection subscription
  utils/format.js           Cell formatting, column detection, search/sort
  utils/phone.js            Phone number <-> internal pseudo-email mapping
  components/
    ProtectedRoute.jsx   Redirects to /login when signed out
    Layout.jsx           Sidebar nav + logout
    DataTable.jsx         Generic searchable/sortable table
    DetailModal.jsx        Full document view on row click
  pages/
    Login.jsx
    CollectionPage.jsx     Shared loading/error/table wrapper
    ContactSubmissions.jsx
    VoiceLeads.jsx
    DemoRequests.jsx
    TutorContacts.jsx
    VoiceRateLimits.jsx
```

### Adding another collection

The table is schema-agnostic — it renders whatever fields exist across the
documents it receives. To add a new collection page, copy one of the files
in `src/pages/` (e.g. `VoiceLeads.jsx`), point it at the new collection
name, add a route in `src/App.jsx`, and a nav entry in
`src/components/Layout.jsx`.

## Notes

- This dashboard is **read-only** by design — it only ever reads from
  Firestore, never writes.
- Data updates live via Firestore's real-time listeners (`onSnapshot`) —
  no manual refresh needed.
- If a collection page shows a permission error, double check that
  [rules.txt](rules.txt) is actually published (Rules tab shows a
  Publish confirmation, not just saved in the editor) and that the signed-in
  user has a matching `dashboardAdmins/{uid}` document — see step 4 above.
- To revoke someone's access, delete their user in **Authentication →
  Users**. Deleting the matching `dashboardAdmins/{uid}` document too is
  good hygiene but not required — without the Auth user they can't sign in
  at all.
- Sessions persist locally (`browserLocalPersistence`) so people don't have
  to log in every visit; the **Log out** button in the sidebar ends the
  session immediately.
