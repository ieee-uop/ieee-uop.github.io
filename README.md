# IEEE University of Petra Student Branch

Website: https://ieee-uop.github.io/

A one-page, mobile-first site for the branch (Arabic first, English toggle): an intro video, what IEEE is, why join as a student, how to join, and how to reach the branch (its WhatsApp community).

## Changing things

| What | Where |
|---|---|
| Instagram link, join link, WhatsApp community link, contact people (none listed now) | `site.config.js` (an empty value hides that item) |
| Page text (Arabic and English sit next to each other) | `index.html` |
| Colours, fonts, spacing | `assets/css/site.css` |
| Video and its poster | `assets/video/ieee-uop.mp4`, `assets/video/poster.jpg` |
| "What we do" photos (4:5, 960x1200) | `assets/img/do-*.jpg`, `assets/img/workshop.jpg` |

Push to `main` and GitHub Pages republishes in about a minute. After changing CSS, JS or `site.config.js`, raise the `?v=` number on their links in `index.html` so phones never mix a cached old file with the new page.

## Facts and sources

The IEEE numbers come from [IEEE at a Glance](https://www.ieee.org/about/at-a-glance), checked 4/12/2026. The student benefits come from the [official membership page](https://www.ieee.org/membership/join). When you update a number, update the date next to its source on the page.

## Credits

- Fonts: Montserrat and Readex Pro (SIL Open Font License, see `assets/fonts/`).
- Music in the video was generated with Google's Lyria RealTime (an AI music model, free tier). The sound effects are generated in code.
- Logos are the IEEE UoP Student Branch's own logo files.
- The event photos in the video and on the page are real photos (IMPACT, SOFEX 2026, the IEEE R8 HTA Hackathon in Kraków, IEEE Jordan AI Modeling Hackathon 2.0, the Arab Robotics & AI Competition at AAU, the Date Palm Festival, IEEE AgriTech Hackathon 2025, the Prompt Engineering workshop poster). No AI-generated images are used.
- The aerial shots of the campus in the video are the University of Petra's own footage (credited inside the video).
- The awards in the video come from the record of achievements of the University of Petra Faculty of IT students, 2025–2026, as the line under each one says.
- The Petra Treasury photo in the video is "Al-Khazneh (The Treasury), Petra, Jordan" by Vyacheslav Argenberg, CC BY 4.0, from [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Al-Khazneh_(The_Treasury),_Petra,_Jordan.jpg). It is credited inside the video, and on the website under the top section (`assets/img/petra-hero-*.jpg`).
