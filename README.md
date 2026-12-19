# Guestbook — journal

React and TypeScript render the page. Supabase Auth handles GitHub OAuth. The SQL function checks the GitHub identity and saves messages in PostgreSQL. Visitors can read all posts. The app has no edit or delete feature.

## Publish without a terminal

1. Unzip the download. Go to [New repository](https://github.com/new), choose **Public**, name it **guestbook-journal** and create it. Use the default main branch. Your expected site address is `https://USERNAME.github.io/guestbook-journal/`. Replace USERNAME with your GitHub username. Keep the trailing slash.
2. Create a project at [Supabase](https://supabase.com/dashboard). Keep the database password private. In **SQL Editor → New query**, paste the entire contents of **setup.sql** from this folder and click **Run** once. Use a fresh project or run each version's own SQL once in the same project. Each version has its own table.
3. In **Authentication → URL Configuration**, set **Site URL** to the expected site address. Also add that exact address to **Redirect URLs**. If sharing one project, keep the first Site URL and add both addresses to Redirect URLs.
4. In **Authentication → Sign In / Providers → GitHub**, copy the callback URL shown. It looks like `https://PROJECT_REF.supabase.co/auth/v1/callback`.
5. Open [New GitHub OAuth app](https://github.com/settings/applications/new). Enter a name, the Pages site address as **Homepage URL**, and the Supabase callback from step 4 as **Authorization callback URL**. Register the app. Generate a client secret. Enter the Client ID and client secret only in Supabase's GitHub provider settings. Enable GitHub and save. If using one Supabase project for both sites, configure the provider just once.
6. In Supabase's **Connect** panel, copy the project URL and publishable key (starts with sb_publishable_). In a plain-text editor, open **docs/config.js**. Replace YOUR_PROJECT_URL and YOUR_PUBLISHABLE_KEY, keeping the quotes. Copy the same settings to **public/config.js** so future builds keep them. Never upload a GitHub client secret, database password, Supabase secret or service_role key.
7. In your GitHub repo click **uploading an existing file** or **Add file → Upload files**. Drag all the extracted contents together, including the docs and public folders. Do not drag the ZIP or the enclosing project folder. Commit to main. Check that docs/index.html and package.json are in the correct locations, with package.json at the repository root.
8. Go to **Settings → Pages → Build and deployment → Source → Deploy from a branch**. Choose **main** and **/docs**, then **Save**. Check **Actions** for the Pages deployment. Open **Visit site** under Pages once published.
9. Sign in with GitHub, authorize the app, and post a short message. Open the same site in a private window and confirm the post is visible and posting requires login. Submit the public Pages URL to D2L. Keep the Supabase project active through grading.

## Troubleshooting

- Setup notice still showing? Check docs/config.js on GitHub and refresh after Pages redeploys.
- Redirect to localhost? Verify both Supabase URL settings match the live address, including the repository path and trailing slash. GitHub's callback must point to Supabase.
- Cannot load or post? Check the matching SQL was run, the project is active, and the project URL and publishable key belong together. If the Data API is disabled, enable it for the public schema.
- 404? Confirm the Pages source is main /docs and docs/index.html exists directly inside docs.

## Optional source development

Use Node.js 24. Run `npm ci` and `npm run dev` in the folder containing package.json. Add the exact local URL (usually http://localhost:5173/) to Supabase Redirect URLs for local OAuth. Edit main.tsx and style.css. Run `npm run build` to regenerate docs from the source and public/config.js. Commit the updated source and docs. Keep node_modules out of GitHub.

[GitHub Pages help](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Supabase GitHub login help](https://supabase.com/docs/guides/auth/social-sign-in/auth-github)
