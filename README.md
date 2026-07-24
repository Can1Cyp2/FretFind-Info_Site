# FretFind Info Site

The public website behind the [FretFind](https://github.com/Can1Cyp2/FretFind) mobile
app: the legal pages the app stores require, plus the account pages Supabase emails link
to.

**Live at:** https://can1cyp2.github.io/FretFind-Info_Site

| Route               | Purpose                                            |
| ------------------- | -------------------------------------------------- |
| `/privacy`        | Privacy policy, required by both app stores        |
| `/terms`          | Terms of service                                   |
| `/delete-account` | Account deletion, Play requires a public URL       |
| `/confirm`        | Where Supabase's "confirm your account" link lands |
| `/reset-password` | Where Supabase's "reset your password" link lands  |
| `/signin`         | Sign in, sign up, forgot password                  |
| `/support`        | Contact page, required by both stores              |

Vite + React + TypeScript, deployed to GitHub Pages with `npm run deploy`.

---

## Running it locally

```bash
npm install
```

```bash
cp .env.example .env.local
```

```bash
npm run dev
```

It comes up at http://localhost:5173/FretFind-Info_Site/, note the subfolder, which
matches how GitHub Pages serves it.

`npm run typecheck`, `npm run build` and `npm run preview` are also available. Without
`.env.local` the site still builds: the policy pages work as normal and the account
pages show a notice pointing at the support email instead of a broken form.

## Keys and what is safe to publish

Supabase gives you two keys. They are not interchangeable:

| Key                                           | Where it goes                                                            |
| --------------------------------------------- | ------------------------------------------------------------------------ |
| **Publishable** (`sb_publishable_…`) | `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env.local`                      |
| **Secret** (`sb_secret_…`)           | The Edge Function only. Never in this repo, never in a`VITE_` variable |

The publishable key is inlined into the JavaScript bundle and is readable by anyone who
visits the site. That is how Supabase is designed to work, the key identifies the
project, and **Row Level Security is what actually protects the data**.

The secret key bypasses RLS entirely. Three things keep it out of the published site:

- `.gitignore` excludes every `.env` file except `.env.example`, which holds only
  placeholders.
- `dist/` is gitignored, so a locally-built bundle can never be committed by accident.
- `vite.config.ts` aborts the build if any `VITE_` variable contains `sb_secret_` or
  `service_role`, so pasting the wrong key fails loudly instead of publishing it.

Nothing else in this repo holds a credential. There is no server, no database
connection string and no third-party SDK.

---

## Deploying

```bash
npm run deploy
```

That builds locally, reading your `.env.local`, and pushes the finished `dist/` folder
to the `gh-pages` branch. The source stays on `main`; only the built site goes to
`gh-pages`. Because the build happens on your machine, GitHub never needs your keys.

One-time setup, in the repository on github.com:

**Settings → Pages → Build and deployment → Source** → **Deploy from a branch**, branch
`gh-pages`, folder `/ (root)`. The branch only exists after your first `npm run deploy`,
so deploy first, then set this.

The site appears at `https://<your-username>.github.io/FretFind-Info_Site/`.

If the repository name is ever anything other than `FretFind-Info_Site`, change `base`
in [`vite.config.ts`](vite.config.ts) to match, or every asset will 404.

### Why there is a 404.html

GitHub Pages has no server-side routing, so a direct request to `/privacy` returns its
404 page. [`public/404.html`](public/404.html) folds the path into a query string and
bounces to `index.html`, where a snippet unfolds it before React Router reads the URL.
Query strings and hash fragments survive the round trip, which is what lets Supabase's
confirmation tokens arrive intact.

---

## Supabase setup

**Authentication → URL Configuration**

Site URL, with no trailing slash, this is what `{{ .SiteURL }}` expands to in the email
templates:

```
https://can1cyp2.github.io/FretFind-Info_Site
```

Redirect URLs (anything not on this allow-list is silently refused):

```
https://can1cyp2.github.io/FretFind-Info_Site/**
http://localhost:5173/**
```

**Authentication → Email Templates**

Replace the default `{{ .ConfirmationURL }}` links with these. The token-hash form works
no matter which browser opens the email; the default only works in the browser that
signed up, which breaks for anyone who signs up on their phone and reads mail on a
laptop.

```html
<!-- Confirm signup -->
<a href="{{ .SiteURL }}/confirm?token_hash={{ .TokenHash }}&type=email">Confirm my email</a>

<!-- Reset password -->
<a href="{{ .SiteURL }}/reset-password?token_hash={{ .TokenHash }}&type=recovery">Reset my password</a>

<!-- Change email address -->
<a href="{{ .SiteURL }}/confirm?token_hash={{ .TokenHash }}&type=email_change">Confirm this address</a>
```

**Authentication → Providers → Email**, turn on *Confirm email* and *Secure email
change*, and set the minimum password length to 8 to match the forms here.

**Project Settings → Authentication → SMTP**, the built-in sender is rate-limited to a
handful of messages an hour and is for development only. Connect a real sender (Resend,
Postmark, SES) before the app is listed, or most sign-ups on launch day will receive
nothing.

### Deploying the deletion function

```bash
supabase functions deploy delete-account
```

`SUPABASE_URL` and the secret key are injected automatically, you do not create those
secrets yourself. Leave JWT verification on (the default).

---

## Account deletion

The browser cannot delete an auth user; that needs the secret key, which cannot be
shipped to a browser. So `/delete-account` re-checks the user's password, then calls the
[`delete-account`](supabase/functions/delete-account/index.ts) Edge Function, which
verifies the caller's token and deletes only that caller's rows and account.

**When you add a table holding user data, add it to `USER_DATA_TABLES` in that function
the same day, and enable RLS on the table.** Anything missing from that list survives a
deletion the user was told was complete.

Note for the App Store: Apple's guideline 5.1.1(v) requires account deletion **inside
the app**, not only on a website. When FretFind gains accounts it needs its own delete
button calling this same function.

---

## Store listing URLs

| Console                              | Field                | Value               |
| ------------------------------------ | -------------------- | ------------------- |
| Play → App content                  | Privacy policy       | `/privacy`        |
| Play → App content → Data deletion | Account deletion URL | `/delete-account` |
| App Store Connect → App Information | Privacy Policy URL   | `/privacy`        |
| App Store Connect → App Information | Support URL          | `/support`        |

Layout

```
public/              as is (404.html, favicon, .nojekyll)
src/components/      Layout and small shared pieces
src/lib/             Supabase client, auth context, config, email-link handling
src/pages/           One file per route
supabase/functions/  Edge Function for account deletion (Deno, not part of the build)
```
