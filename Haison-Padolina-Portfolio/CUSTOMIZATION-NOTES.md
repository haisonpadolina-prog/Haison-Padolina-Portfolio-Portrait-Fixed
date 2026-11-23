# Haison Padolina Portfolio — UI Customization

This archive is a personalized UI-only adaptation of the supplied reference project. The supplied third-party portfolio ZIP was used only as a source/reference project. The customized public portfolio now presents Haison Padolina’s identity and content.

## Run locally

1. Install Node.js LTS.
2. Open this folder in VS Code / terminal.
3. Run `npm install`.
4. Run `npm start`.
5. Open the local URL printed by the server (usually http://localhost:3000).

For a static preview, open `docs/index.html` with a local static server (for example VS Code Live Server).

## UI changes included

- Set the halftone layout as the default layout.
- Replaced the public portfolio identity, biography, links, skills, experience, and project showcase.
- Added the supplied four project screenshots.
- Added a 3×3 monochrome halftone portrait sprite for pointer-following direction changes.
- Disabled the reference owner's Supabase chat endpoint in the frontend; no Supabase credentials or database changes were made.
- Updated the GitHub integration username to `haisonpadolina-prog`.

## Still pending / intentionally not invented

- Individual repository/live-demo links and precise tech stacks for each project. Current project links point to your GitHub profile until individual URLs are supplied.
- Certificates and testimonials are omitted because no personal certificates or testimonials were supplied.
- Real visitor counts require a future backend integration; the reference's simulated viewer counter is hidden.
- Sound toggle is not implemented yet.

## Backend boundary

No database schema, Supabase SQL, server implementation, or admin authentication was migrated. Backend integration remains a separate future phase. Review the existing admin files before deploying them publicly because they originated from the reference project.
