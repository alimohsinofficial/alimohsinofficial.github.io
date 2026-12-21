# Personal projects

Each project lives at `projects/my/<slug>/`:

- `index.html` and `index.md`: portfolio case study, canonical HTML and agent-readable Markdown.
- `renders/`: original PNG renders plus optimized WebP display copies.
- `3d/index.html`: the project’s standalone interactive viewer, with the shared consent stylesheet and analytics loader added to the hosted copy.
- Third-party licenses remain alongside the standalone viewer.

`index.html` at the collection root lists personal projects. Studio and Tactical share portfolio content through `assets/documents.js`; standalone viewers open in a new tab and are never embedded or restyled.

Register copied, unmodified files in `import-manifest.json` with SHA-256 checksums. The site checker validates the checksum of every registered file and checks that a standalone viewer’s local dependencies exist. It applies the portfolio’s CSP, metadata and Markdown checks to the surrounding collection and project pages, and verifies the original viewer hash after stripping those two hosted tags.

For Sofa, only the current self-contained viewer and current renders were published. Build dependencies, previous versions, references, tests and local working files are not deployment assets. No build is required to view the copied application.

## Software releases

Keep each app under projects/my/<slug>/ with its page, Markdown and artwork.
Store downloadable archives and SHA256SUMS.txt under releases/<version>/<platform-architecture>/.
Preserve released versions. Register each archive digest in import-manifest.json.
Splice ships as the unchanged Windows executable, setup instructions and asset licenses.
The app installs FFmpeg separately. Do not include local preferences or build caches.
