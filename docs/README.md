# Writing site

GitHub Pages publishes this Jekyll site from `main` → `/docs`.

To publish an essay, create `docs/_posts/YYYY-MM-DD-slug.md` with this front matter:

```yaml
---
layout: post
title: Your title
---
```

Then add the Markdown body and commit. GitHub Pages builds the index, individual post and RSS/Atom feed at `index.xml`. There are no sample posts.

The existing Python application remains untouched until the static site and domain are verified.
