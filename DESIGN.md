# Portfolio design review — 2 December 2026

## What was actually assessed

A qualitative desktop review of the live homepages and project galleries of
[Yan Holtz](https://www.yan-holtz.com/),
[Amy Cesal](https://www.amycesal.com/) and
[Kerry Kolosko](https://kerrykolosko.com/visualisations/).
These examples were chosen for their relevance to analytics and information design,
not because evidence established them as the highest-converting portfolios.

No access to their analytics, eye tracking, heatmaps or visitor interviews was available.
The attention paths below are hypotheses based on visual hierarchy, not measured behavior.
No claim can be made that visitors spent the most time in any specific region.

| Example | Observed structure | Hypothesized first attention | Useful lesson | Caution for Tanya |
|---|---|---|---|---|
| Yan Holtz | Dominant role headline, short specialty statement, credibility signals and clear work CTA | Role headline, supporting evidence, work button | State the specialty and give a direct next step | Do not reproduce follower statistics or an animated network background without a purpose |
| Amy Cesal | Concise professional identity, portrait, consistent project thumbnail grid and visible project names | Portrait/identity on home; large thumbnails in portfolio | Give work a repeatable visual structure and recognizable labels | A thumbnail by itself does not explain the problem, contribution or evidence |
| Kerry Kolosko | Explicit Power BI focus and a gallery of actual visualization work | Specialty heading, then colorful project examples | Use approved artifacts as evidence, rather than generic tool logos | Reduce the vertical distance between identity and first project; verify contrast independently |

## What the research supports—and does not

[Lindgaard et al. (2006)](https://doi.org/10.1080/01449290500330448)
found visual-appeal judgments after very brief exposure, including 50 ms. This
does not establish comprehension, portfolio conversion or a universal deadline
for winning interest.

[Liu, White and Dumais (2010)](https://www.microsoft.com/en-us/research/wp-content/uploads/2010/10/dwelltime.pdf)
analyzed web-page dwell time and described initial screening followed by more
detailed examination. These are general browsing findings, not a study of PhD
faculty reviewing portfolios. Dwell time is not a direct measure of attention,
understanding or positive interest.

[NN/g’s interpretation](https://www.nngroup.com/articles/how-long-do-users-stay-on-web-pages/)
emphasizes communicating value within the first ten seconds. Use ten seconds
as a formative design-test interval, not as a guarantee of retention.

## Proposed visual system

- Warm neutral background #f7f5ef with dark blue-gray #202a30 text.
- Muted text #55636a, used only where contrast remains sufficient.
- Terracotta #97452e for the primary action and restrained emphasis.
- Deep teal #25595c for secondary information.
- Georgia headings and a system sans-serif body distinguish editorial hierarchy
  without waiting for external font downloads.
- Repetition, proximity, alignment and whitespace organize the page.
- Color distinguishes hierarchy; it is not the only signal of interaction.
  Underlines, labels and focus outlines reinforce meaning.
- Neutral surfaces let future project images carry more color without competing
  with site navigation.
- No claim that a specific hue universally creates trust or improves retention.

Calculated text contrast:
ink/paper 13.42:1; muted/paper 5.70:1; accent/off-white 6.49:1;
teal/research background 6.60:1. These pairs exceed the WCAG AA 4.5:1
normal-text threshold, but this is not a full accessibility audit.
[W3C contrast guidance](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).

## First ten seconds: design hypothesis

1. Identify Tanya and her focus: analytics, information systems and organizations.
2. Understand what she builds: dashboards, surveys and operational tools.
3. Notice a concrete project title and open an overview.

The design brings selected work directly after a short introduction, rather than
putting the entire career history before the projects. Project summaries explain
the work before asking visitors to open more detail. Research questions are
separate from established results. Real screenshots should be added only after
permission and redaction have been confirmed; no fabricated dashboard is used.

## Validation still required

Recruit a small formative sample spanning PhD readers and analytics hiring
readers. Do not present it as statistically representative.

- Show the first screen for ten seconds, hide it, and ask: Who is this person?
  What do they work on? What would you open next, and why?
- Restore the site and ask participants to find one project showing individual
  contribution and one research interest. Record first click and task completion.
- Ask them to explain the project and distinguish delivered work from research
  questions. Ask what was unclear or weakened credibility.
- Measure voluntary continuation alongside comprehension; longer time may also
  indicate confusion.
- Later, consented analytics could measure project opens, active reading time and
  contact actions. Section visibility measures exposure, not eye gaze.
- Keep the draft free of third-party analytics until a measurement choice is made.

## Editing and publishing

The content lives in index.md. Edit the introductory YAML fields, featured project
bodies (Markdown blocks), archive groups and research questions there. The About
section is ordinary Markdown after the closing front-matter delimiter.

The layout and embedded responsive CSS live in _layouts/default.html. GitHub Pages
configuration lives in _config.yml. No external fonts, JavaScript libraries or
analytics are required.

This repository is a project site: its standard URL after Pages is enabled on the
chosen publishing branch is https://tanya221998.github.io/tanyasportfolio.github.io/.
The draft branch is for review and is not itself a deployed preview.

Before publishing: confirm case-study wording, current role, public contact method,
capstone attribution and permission for artifacts. Add a CV and personal material
when Tanya supplies them. The existing README and LICENSE are preserved.
