---
layout: default
research_detail: true
navigation_page: true
title: Sitemap
stage: Site navigation
summary: Find the portfolio sections, research projects, case study and other writing.
---

## Portfolio

{% for item in site.data.navigation %}
- [{{ item.label }}]({{ '/' | relative_url }}#{{ item.anchor }})
{% endfor %}

## Research projects

{% for card in site.data.research %}{% assign detail = site.pages | where: 'url', card.path | first %}
- [{{ detail.title }}]({{ card.path | relative_url }})
{% endfor %}

## Case study

{% assign case_studies = site.pages | where: 'case_study', true %}{% for study in case_studies %}
- [{{ study.title }}]({{ study.url | relative_url }})
{% endfor %}

## Writing elsewhere

- [Other thoughts on Medium]({{ site.links.medium }})
