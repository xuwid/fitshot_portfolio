# FitShot: portfolio site

A one-page site that explains [FitShot](https://github.com/abdullahhhomer/Fitshot) to small clothing brand owners: what it does, how it checks every photo before it can be published, and what it doesn't do. Plain HTML, CSS and JavaScript, with no build step.

[![FitShot in use: choosing a person, a garment and an AI model, then the checked result](docs/fitshot-demo.gif)](assets/video/fitshot-walkthrough.mp4)

*The FitShot app in use, sped up. Click it for the full walkthrough video.*

## What's on the page

![The first screen: the headline "Dressed. Checked." next to a looping video of FitShot](docs/hero.jpg)

- **Hero:** the headline and a silent, looping clip of the app at work.
- **Before and after:** drag (or, with a mouse, just move) across a photo to see the clothes change while the face, pose and background stay the same. Three examples, each with its Verified or Needs your check sticker.
- **Watch it work:** the full walkthrough and the every-screen slideshow, starting muted when scrolled into view.
- **Four steps** of the Fitting room, the **Inspection** card in plain language, a **lookbook** of real outputs, the built-in **cast**, and an honest **what it does / what it doesn't** list.

| Before and after | Inspection | Phone |
|---|---|---|
| ![Before and after slider](docs/before-after.jpg) | ![Inspection card](docs/inspection.jpg) | ![The site on a phone](docs/phone.jpg) |

## Videos

| Video | Length | What it shows |
|---|---|---|
| [fitshot-walkthrough.mp4](assets/video/fitshot-walkthrough.mp4) | 1:19 | One real try-on, end to end, captioned step by step |
| [fitshot-slideshow.mp4](assets/video/fitshot-slideshow.mp4) | 1:47 | Every screen of the app in 23 captioned steps |
| [fitshot-hero-loop.mp4](assets/video/fitshot-hero-loop.mp4) | 0:21 | The silent loop in the hero, cut from the walkthrough |

## Run it locally

Open `index.html` in a browser, or serve the folder:

```bash
python -m http.server 8080
```

Then visit <http://localhost:8080>.

## Deploy on Vercel

1. Import this repository in Vercel.
2. Framework preset: **Other**. Leave the build command and output directory empty.
3. Deploy. Every push to `main` deploys again.

`vercel.json` sets caching for the fonts, images and videos. `.vercelignore` keeps `docs/` and this README off the live site.

## Files

| Path | What it is |
|---|---|
| `index.html` | The page |
| `styles.css` | FitShot's colors (cobalt, volt lime, ink on white) and type (Anybody, Bricolage Grotesque) |
| `script.js` | Ribbons, videos, the before/after slider, step viewer, Inspection card and lookbook |
| `assets/img/` | WebP screenshots, synthetic people, garment photos and real try-on results |
| `assets/video/` | The three MP4s above |
| `assets/fonts/` | Self-hosted variable fonts |
| `docs/` | Screenshots and the GIF used in this README only |

## Honest by design

- Every person and garment shown is synthetic (AI-generated). No real customer photos are used.
- The $500 to $3,000 photoshoot cost is an unsourced estimate, and the site says so.
- $0.004 per accepted photo comes from the demo run's Costs page, not a general price.
- "Test run" photos come from a benchmark that ran only the local checks, so they are never shown as Verified.
