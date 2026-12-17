# Vacation Destinations — Hero rotation

The homepage retains images/hero-waterpark.webp as the first slide, the image between every clip, and the fallback at all times. The original desktop/mobile teal gradients, palm artwork, headline, copy, and layout remain in place. No YouTube iframe or player is used.

## Activate clips

The four YouTube links are retained as source references in hero-rotation.js. They are not direct media files. No video files were supplied, so all four file fields are intentionally null; no missing media requests are generated.

For each clip, obtain an authorized copy and export a 10-second scenic segment with no audio track. Prefer H.264 MP4, 1280x720 or 1920x1080, yuv420p, fast-start metadata and a reasonable file size for mobile. Avoid logos, captions, and title cards in the chosen segment. Upload under videos/hero/ and set that source's file field to the actual relative filename.

Suggested filenames:
- videos/hero/clip-01.mp4 — https://youtu.be/xea6FqO1jCg
- videos/hero/westgate-resort.mp4 — https://youtu.be/pwcRR6bQZvI
- videos/hero/westgate-myrtle.mp4 — https://youtu.be/akE5hhl-tE4
- videos/hero/villa-del-palmar-cancun.mp4 — https://youtu.be/ZvFBY1J2NGg

The image displays for five seconds between clips. Each clip plays for up to ten seconds and fades out in 750 ms. Native playback is muted and inline, without video controls. A separate discreet pause-motion button appears only after a clip plays. Failed clips are skipped; all failures leave the original image. Playback is stopped while the hero is offscreen, the tab is hidden, or reduced motion is enabled. Data Saver users keep the photo.

No changes to any other site pages, shopping cart, or package content.
