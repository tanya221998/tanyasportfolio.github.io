# Editing the portfolio

## Site identity and public links

Edit `_config.yml`. This is the only place to change:

```yaml
title: Tanya Singh
tagline: Analytics & Information Systems
title_separator: " "
```

`title` supplies the site name in the navigation, hero, footer and browser tabs.
The homepage tab joins `title` and `tagline` with `title_separator`. Other pages
join `page title` and `site title` with the same setting. Use `" "` for one space,
`" | "` for a pipe, or `""` for no separator. Keep quotes around the separator so
YAML preserves its spaces. Leave `tagline` empty or remove it to omit it from the homepage tab. Use quotes around YAML
values that contain a colon followed by a space, or other YAML punctuation.

The same file holds the default description, public profile/project links, domain
and project-site base path. Changing a public link there updates every place that
uses it. Keep `url` and `baseurl` unchanged unless moving the site.

## Content map

| What to edit | Single source |
| --- | --- |
| Site name, tagline, title separator, default description and public links | `_config.yml` |
| About text and analytical project overview | `index.md` |
| Research project title, detailed summary and full text | `research/<project>.md` |
| Research card order and short teaser copy | `_data/research.yml` |
| Section navigation labels and order | `_data/navigation.yml` |
| Duke case study | `duke-events.html` |
| Shared colors and font families | `assets/site-theme.css` |
| Fonts, metadata and browser-title construction | `_includes/site-head.html` |
| Shared footer structure | `_includes/site-footer.html` |
| Shared Duke demonstration image | `_includes/duke-board-image.html` |
| Homepage and research-page layout | `_layouts/default.html` |
| Particle motion and React project disclosure | `frontend/app.jsx` |

Research card titles and sitemap titles are read from the research pages; do not
copy them into a second file. A card's short teaser and a page's detailed summary
serve different purposes and can intentionally differ. The sitemap uses the same
navigation and project data as the homepage.

For a new research page, copy the frontmatter structure from an existing page,
then add its generated `.html` path and short summary to `_data/research.yml`.
The `path` must match the page's URL. Do not add a homepage `title` to `index.md`;
the homepage identity comes from `_config.yml`.

The Duke HTML file has frontmatter so Jekyll processes the shared includes.
Keep it when editing. Its local CSS controls the case-study layout; shared theme
tokens control the palette and font families. The image include uses fictional
demonstration data and must retain an honest alternative description.

## Publishing

Commit changes to `main`. GitHub Actions builds Jekyll, bundles React/D3, checks
generated navigation and branding, tests touch motion and runs automated
accessibility checks before deploying GitHub Pages. Wait for a successful run
before reviewing the live page. A hard refresh may be necessary for cached pages.

Existing page URLs stay the same. The browser tab text is separate from the
repository name and URL. Automated accessibility checks do not replace testing
with assistive technology.
