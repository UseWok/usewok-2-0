# Add a separate article introduction

## What will change

- Add a nullable `intro` field to articles without altering existing article data
- Add an **Introduction** editor field separate from the existing excerpt and body.
- Allow plain text and only light HTML (`p`, `strong`, `em`, `a`) by sanitizing the rendered output.
- Display article pages in this order: title, introduction, cover image, body.
- Use a short text-only version of `intro` on article cards when available; keep the existing excerpt as a fallback for older articles.
- Keep the body and cover-image behavior unchanged, including removal of a duplicated cover image from the body.

## Technical details

- Apply an additive database migration: `blog_posts.intro TEXT NULL`.
- Include `intro` in public/admin article queries, save, duplicate, preview, metadata-description fallbacks, and related article previews.
- Add a small shared safe-introduction renderer that strips unsupported tags and unsafe link attributes.
- Regenerate database types through the migration tool and verify the editor, blog list, article preview, and public article page.
