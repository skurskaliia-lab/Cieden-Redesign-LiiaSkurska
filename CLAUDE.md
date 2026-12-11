# Cieden website redesign

Reply in the language of the request. Write code, comments and commit messages in English.

## Design source of truth
Figma file: "Cieden Redesign — Design System". The link is not stored in this public repository; ask the team for it.

| Page | node-id | Contains |
|---|---|---|
| Foundations | `0:1` | colors, type, radii, spacing |
| Components | `3:2` | Button, Arrow button, Tab, Tabs, Chip, Mock-up frame, Card, Tag |
| Page sections | `41:22` | Header, Footer, heroes, grids, FAQ, Contact, Plans, Cases, article and case blocks |
| Templates | `41:23` | Blog article, Service, Hire, Listing, Case study (Desktop + Mobile) |

- Read the relevant node through the Figma MCP **before** writing or changing UI. Never guess values from memory or screenshots.
- If Figma is unavailable, or disagrees with itself or with the code, stop and ask.

## Design rules
- Every arrow button (a button whose only content is an arrow icon) is round: `border-radius: 50%`. Never square or a rounded rectangle.
- Card content is fully visible without hover. Hover may add motion or emphasis (shadow, arrow rotation) but must never be the only way to reveal text.

## Tokens
- All colors, spacing, radii and font sizes live in **one** file (`tokens.css` or the stack's equivalent).
- Use the CSS variable names set in Figma (variable "code syntax"), e.g. `--ink`, `--acc`, `--r-lg`, `--spacing-md`, `--fs-h2`.
- No hardcoded hex, px spacing or radii inside components. Missing token: ask, don't invent.
- Note: in Figma `--white` is the page background (ink 5%), not pure white.
- Color modes: Light and Dark (hero, nav, footer, Contact, Subscribe band, featured Plan card).
- Layout and Typography have Desktop and Mobile values. Page padding 152/16, section spacing 128/64.

## Typography
- Gilroy, weights 400 and 600 only. Use the Figma text styles (Display, Heading, Body, Label).
- Do not commit Gilroy font files unless the license and repo visibility allow it. Ask first.

## Structure
- One Figma component = one code component, with the same name.
- Component variants = props (`type`, `state`), not copies of the component.
- Pages are only stacks of section components, as in Templates.
- Check for an existing component before creating a new one.
- Mobile is the same components restyled, not a separate set of files.

## Clean code
- Stack: use what the repository already has. If it is empty, propose a stack and wait for approval.
- Build only what was asked. No speculative features, wrappers or "just in case" options.
- No new dependency without asking and saying why.
- Delete unused code, styles, assets and `console.log`. No commented-out code or `*-v2`, `*-final`, `*-copy` files.
- Semantic HTML, keyboard focus states, `alt` text, real headings in order.
- Keep SEO intact: titles, meta descriptions, existing URLs, structured data. Changing a URL needs approval and a redirect.
- Optimize images; do not commit raw exports.

## Security
- Never put API keys, tokens, passwords, admin URLs, database strings, client data or personal data in code, comments, commits or example content.
- Secrets go in `.env.local` (git-ignored). Commit only `.env.example` with empty values.
- Anything sent to the browser is public. Calls to the admin panel that need a secret run server-side only.
- Never read, print or log the contents of `.env*` files other than `.env.example`.
- `.gitignore` must cover `.env*` (except `.env.example`), `node_modules`, build output and `.DS_Store`.
- If you find a secret in the code or git history, stop and report it. The key must be rotated; deleting the line is not enough.

## Git
- Work in a branch, never directly on `main`.
- Small commits, one change each, e.g. `feat: add FAQ section`.
- Before committing: run build and lint, review the diff for secrets and unused files.
- Commit or push only when asked.

## Done means
- Matches Figma on Desktop (1440) and Mobile (390).
- Build and lint pass, no console errors.
- Briefly list what changed and anything that differs from Figma.
