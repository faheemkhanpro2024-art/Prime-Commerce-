# Prime Commerce Website

Static website (HTML, CSS, JavaScript). No build step needed.

## Structure
```
index.html  about.html  services.html  team.html
portfolio.html  contact.html  privacy-policy.html  terms.html  404.html
css/style.css      js/main.js
assets/images/     (logo, favicon, hero, sample project art)
sitemap.xml  robots.txt  _headers
```

## Before going live (replace placeholders)
1. Email: search all files for `hello@your-domain.com` and replace with your real email. Also edit `contactEmail` in `js/main.js`.
2. Domain: replace `https://primecommerce.pages.dev` in all pages, `sitemap.xml` and `robots.txt`.
3. Add your WhatsApp number, address and hours (footer and contact.html).
4. Portfolio, Team and Testimonials contain clearly marked placeholders. Replace with real, approved content.
5. Have Privacy Policy and Terms reviewed by a legal professional.

## Deploy to GitHub + Cloudflare Pages
1. Create a new GitHub repository, upload all files (root of repo = this folder).
2. Cloudflare Dashboard > Workers & Pages > Create > Pages > Connect to Git > choose the repo.
3. Framework preset: None. Build command: leave empty. Build output directory: `/` (or leave blank).
4. Save and Deploy. Add your custom domain under the Pages project's Custom domains tab.
