Portfolio file guide
====================

This is a static website. Open index.html directly, or upload the complete
folder to a static website host. No Astro installation or build step is needed.

HTML pages
  index.html              Home / all works
  about/index.html        About
  resume/index.html       Resume
  category/*/index.html   Category landing pages
  work/*/index.html       Individual project pages

Stylesheets
  css/global.css          Shared fonts, colors, layout, header, footer
  css/archive.css         Home/category grids and project cards
  css/project.css         Individual project pages
  css/about.css           About page
  css/resume.css          Resume page
  css/familysearch.css    FamilySearch internship case study

JavaScript
  js/site.js              Shared mobile navigation
  js/archive.js           Project filtering and browser history

Edit text and images in the corresponding HTML page. Edit shared colors,
type sizes, and spacing in the :root section at the top of css/global.css.
Relative asset paths are already set for each page's directory depth.

The data-astro-cid-* attributes are preserved static styling scopes, used
to keep similarly named classes on different components from conflicting.
They are ordinary HTML data attributes and require no framework or runtime.
Keep each attribute paired with its matching CSS selector when editing.

Existing external image and Google Fonts URLs are preserved.

Local project images
  assets/images/familysearch/  Screenshots from the internship presentation
