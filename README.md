# Chalo Ghumne

A responsive static travel website with a separate browser-only content studio. The public page loads section data from `data/*.json` using jQuery AJAX. The admin stores local drafts in the current browser for preview; it does not write to the hosted files or publish content by itself.

## Run locally

JSON requests do not work when opening the pages as `file://`. Serve the project folder over HTTP instead:

```powershell
python -m http.server 8000
```

Or use the VS Code Live Server extension. Open:

- Public site: `http://localhost:8000/`
- Content studio: `http://localhost:8000/admin/index.html`

The site uses Bootstrap, jQuery, Swiper, AOS, Font Awesome and Google Fonts from CDNs, so those resources need an internet connection.

## Edit and publish content

1. Open the Content Studio and choose a section.
2. Edit fields, add/remove items, set visibility and move records. Changes save to this browser and appear in a public-site preview opened from the same browser.
3. Choose **Export JSON** to download the current section.
4. Replace the matching file under `data/` on the hosting server. Exported data is the public source; LocalStorage is only a local preview and is not shared with visitors.

Section exports map to these files:

- Hero banners: `data/hero.json`
- Destinations: `data/destinations.json`
- Tour packages: `data/packages.json`
- Experiences: `data/experiences.json`
- Social media: `data/social-media.json`
- Testimonials: `data/testimonials.json`
- Travel journal: `data/blogs.json`
- Image gallery: `data/gallery.json`
- Promotional banner: `data/promotions.json`
- Contact and social settings: `data/settings.json`

Use image URLs or paths that are publicly reachable from the website. The sample photography uses Unsplash image URLs.

## Current integrations

There is no backend, database, authentication or mailing-list service. The enquiry form opens a prefilled email draft, and newsletter submission is an interface-only demo until connected to a mailing-list provider. Admin edits are not shared; publish by exporting JSON and replacing the matching hosted file.
