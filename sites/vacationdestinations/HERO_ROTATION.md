# Vacation Destinations — YouTube hero rotation

The homepage uses the official YouTube IFrame Player API with these four video IDs:

- xea6FqO1jCg
- pwcRR6bQZvI — Westgate Resort
- akE5hhl-tE4 — Westgate Myrtle
- ZvFBY1J2NGg — Villa del Palmar Cancún

No MP4 files are required. The original images/hero-waterpark.webp remains the opening slide, appears between clips, and stays behind every player as a fallback. The gradient, illustrated palms, headline, copy, layout and colors remain unchanged.

Each player starts at 5 seconds (adjustable; scenic boundaries have not been verified), with approximately 10 seconds of playback, and a three-second photo interval. The video layer fades in after the PLAYING event and fades out before destruction. Playback is muted through the YouTube API, inline, and uses the documented controls=0 player parameter. No attempt is made to remove YouTube branding or ads. Embedded playback availability, ads and autoplay restrictions are determined by YouTube, the uploader and the visitor's browser.

If a video fails to load, the photo stays and the rotation skips that clip. If all fail, a play button allows a retry. On autoplay-blocked browsers, the visitor can start playback using the play button. The script respects reduced-motion and Data Saver preferences, and pauses playback outside the viewport or in hidden tabs.

To change clip intervals or start points, edit hero-rotation.js.
