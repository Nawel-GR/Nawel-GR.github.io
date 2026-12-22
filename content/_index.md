---
# Leave the homepage title empty to use the site title
title: ''
summary: ''
date: 2022-10-24
type: landing

sections:
  # Biography: photo moved to the left via assets/css/custom.css (no education here).
  - block: resume-biography
    id: about
    content:
      # Author profile to display — a slug in `data/authors/` (this site uses `me`)
      username: me
      text: ''
      button:
        text: Download CV
        url: uploads/resume.pdf
    design:
      # No gradient_mesh — let the clean Minimal theme background show through.
      avatar:
        size: medium # small | medium | large | xl | xxl
        shape: circle # circle | square | rounded
  # Styled Education + Experience (education first).
  - block: resume-experience
    id: experience
    content:
      username: me
    design:
      date_format: 'January 2006'
      is_education_first: true
  - block: portfolio
    id: projects
    content:
      title: Research & Projects
      count: 4              # projects shown on the home; the rest are under "See all projects"
      sort_by: Weight         # order set by `weight` in each project (1 = first)
      sort_ascending: true
      archive:
        enable: true
        text: See all projects
      filters:
        folders:
          - projects
    design:
      columns: 2
      fallback_icon: code-bracket
  - block: collection
    id: publications
    content:
      title: Publications
      filters:
        folders:
          - publications
    design:
      view: citation
  - block: markdown
    id: teaching
    content:
      title: Teaching
      text: |
        Teaching Assistant for multiple courses at Universidad de Chile:

        - **CC1000** — Computational Tools
        - **CC1002** — Introduction to Programming
        - **CC3101** — Discrete Mathematics
        - **CC5205** — Data Mining
        - **CC5402** — Software Project
        - **CC5219** — Multimodal Generative Artificial Intelligence
  - block: collection
    id: events
    content:
      title: Talks & Events
      count: 4              # events shown on the home; the rest are under "See all"
      archive:
        enable: true
        text: See all events
      filters:
        folders:
          - events
    design:
      view: article-grid
      columns: 2
  - block: contact-info
    id: contact
    content:
      title: Contact
      subtitle: Open to collaborations in ML, NLP and applied research.
      username: me
      email: nahuel.gomez@ug.uchile.cl
      social:
        - icon: brands/linkedin
          url: https://www.linkedin.com/in/nahuel-gomez-raguileo/
        - icon: brands/github
          url: https://github.com/Nawel-GR
      show_form: false
---
