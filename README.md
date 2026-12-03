# alnah.me

## Documentation

- [Structure](docs/structure.md)
- [Titles](docs/titles.md)
- [Diagrams](docs/diagrams.md)
- [Social images](docs/social-images.md)
- [Development](docs/development.md)
- [Styles](docs/styles.md)

## Writing posts

Posts live in `src/content/posts/<slug>/index.md`.

Required frontmatter:

```md
---
title: 'Post Title'
date: 2026-03-01
draft: false
description: 'Brief description for feeds and cards.'
category: enseigner
tags:
  - tag1
  - tag2
---

# Post Title
```

Optional frontmatter:

```md
---
lastmod: 2026-03-02
aliases:
  - /old-post/
publishDate: 2026-03-01
expiryDate: 2026-12-31
newsletter: |
  ## Bonjour

  Lisez [le billet](https://alnah.me/articles/<slug>/).

  À bientôt.
---
```

- the body must start with a `# H1` matching the frontmatter `title`
- `description` is the summary used for feeds, cards, and search previews
- `category` is required; allowed values live in `src/lib/content/taxonomy.ts`
- `draft: false` means the post is public
- the post page and cards show « Publié le … », plus « Mis à jour le … » when `lastmod` is later than the publication date

### Newsletter body

`newsletter` is the email body of the post. It is never published, indexed, or
included in the raw Markdown export. Write it as a YAML block scalar, every line
indented by two spaces; a line starting at column zero ends the value.

- no `{{ TrackView }}` or `{{ TrackLink }}`: tracking is off;
- no link starting with `/`: the email is read away from the site, so every link
  is absolute;
- body and text alternative must not be empty.

`make newsletter SLUG=<slug> DRY=1` prints both parts, the body then the text
alternative after a `=== text alternative ===` marker. Without `DRY`, the command
creates or updates the campaign draft and sends the test to `LISTMONK_TEST_TO`.
That address must already be a subscriber, and it stays out of the newsletter
list. See `docs/newsletter-campaign.md` for the call-to-action block and the
template.
