# Tribuzz website

Static site (HTML/CSS/JS). Content lives in `content/site.json`; the admin dashboard is Pages CMS (`.pages.yml`).

## Publish on GitHub Pages
1. Create a GitHub repository and upload everything in this folder (including `.pages.yml`).
2. Repository Settings → Pages → Deploy from branch → `main` / root.
3. Custom domain: enter `tribuzz.site`, then in Hostinger DNS add the GitHub Pages A records and a `www` CNAME pointing to `<username>.github.io`.

## Dashboard
Go to https://app.pagescms.org, sign in with GitHub, open the repository. Edit projects, services, numbers, clients, testimonials, contact details and images. Saving commits to the repo and GitHub Pages republishes in about a minute.

## Contact form messages
Create a free form at https://formspree.io, copy its endpoint URL, and paste it into Dashboard → Contact settings → Contact form endpoint. Messages arrive by email and in the Formspree inbox.

## Caching
`index.html` loads CSS and JS with a `?v=` version. After changing `css/` or `js/`, bump that value so visitors get the new files straight away. Dashboard edits to `content/site.json` need no bump: the page always revalidates it.

## Work (portfolio)
The home page shows three category cards (Media Production, Photography, Content Creation). Each opens `work.html#media-production`, `#photography` or `#content-creation`, a gallery page with a viewer. Content Creation has Reels / Carousels / Static posts filters. Add videos and photos in the dashboard under **Work (portfolio)**.
