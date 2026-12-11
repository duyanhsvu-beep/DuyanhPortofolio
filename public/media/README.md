# VUVISUALS — Media Folder Guide

Use this folder structure to organize local media assets for your portfolio:

- `public/media/images/posters/` — Project thumbnails and poster images (`.jpg`, `.webp`, `.png`). Reference in `src/content/portfolio.json` as `/media/images/posters/your-file.jpg`.
- `public/media/images/portraits/` — About section portraits and brand photography.
- `public/media/videos/hero/` — Short, compressed muted MP4 hero loops (ideally `< 5 MB`, 720p–1080p H.264). Reference as `/media/videos/hero/your-loop.mp4`.
- `public/media/videos/projects/` — Small local clips only.

## Hosting Larger Video Files (Recommended)

Avoid committing large full-length video files directly to GitHub. Instead, host full videos on a dedicated video/CDN host and paste the URL in **Manage projects**:

- **Vimeo** (Standard / Plus / Pro): Great for private/unlisted portfolio embeds and clean muted hero loops (`https://vimeo.com/ID/HASH`).
- **Cloudflare R2 / Bunny.net Stream / Mux**: Best for ultra-fast direct `.mp4` / HLS streaming at near-zero monthly cost (`https://media.yourdomain.com/hero/clip-01.mp4`).
- **YouTube / LinkedIn**: Supported natively for full project cases and embeds.

## Publishing Updates Permanently

1. Open **Manage projects** on your website to add projects, drop media, and arrange the **Hero Reel** order.
2. Click **Download portfolio.json**.
3. Replace `src/content/portfolio.json` with the downloaded file and redeploy.
