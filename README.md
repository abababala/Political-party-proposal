# Party office site: setup (works from a phone)

Repo: abababala/Political-party-proposal, branch main. Already set in config.yml.

## 1. Upload
Unzip. In the repo tap "uploading an existing file", select ALL the files (index.html, admin.html, app.js, style.css, config.yml, and the six .json files, plus README.md), then Commit changes. Everything sits at the top level on purpose, so no folders are needed.

## 2. Turn on the site
Repo Settings, Pages, Deploy from a branch, main, / (root), Save. If no build starts, edit README.md and commit to nudge it. Check the Actions tab for a green tick. The site will be at:
https://abababala.github.io/Political-party-proposal/

## 3. Token and login
GitHub Settings, Developer settings, Personal access tokens, Fine-grained tokens. Repository access: only Political-party-proposal. Permission: Contents = Read and write. Then open
https://abababala.github.io/Political-party-proposal/admin.html and sign in with the token. Keep the token private.

## Where things are edited (admin)
- Settings and content: look, fonts, sizes, notices, hero, LGA finder, numbers, section order/on/off/spacing/columns/colors/photos, coverage (LGA list), forms, footer.
- Leaders and directory, Offices and map, News, Meetings, Document library: one screen each.

## Set up first
1. Coverage: paste your LGAs, one per line. They feed the finder, every filter and the member form. Spell them the same way in People and Offices.
2. Offices: add latitude and longitude for each (in Google Maps press and hold a spot and copy the numbers). The sample coordinates are placeholders.
3. Member form: paste a Formspree URL (or similar) as the endpoint, then test it.

## Things to know
- Saving in the admin updates the live site in 1 to 3 minutes.
- Dates look like 2027-01-15T16:00:00+01:00. Past meetings hide on their own.
- Share previews (WhatsApp, X) are set in the og: lines at the top of index.html, not in the admin.
- No member logins or ID verification: this is a static site. The member form only sends entries to your form service.
- The full list of Nigerian LGAs is not built in. You enter the LGAs the office covers.
- Fonts load from Google Fonts. Maps use OpenStreetMap.
 
