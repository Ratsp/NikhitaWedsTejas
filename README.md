# तेजस व निखिता — शुभविवाह निमंत्रण

A digital wedding invitation in Marathi for Tejas & Nikhita, 27–28 December 2026, Cocoon Stays, Govardhan, Nashik.

It's a plain static site: no build step, no framework.

## What's in it

- **Opening screen**: tap to open; background music starts.
- **श्री गणेश** vandana.
- **The invitation** with the couple's names.
- **Scratch card** that reveals the date, with a countdown.
- **Events**: one full-screen card per function, each with its own colours, decoration and artwork.

  | Function | Date and time |
  |---|---|
  | साखरपुडा | 27 Dec, 11:00 am |
  | हळद | 27 Dec, 3:00 pm |
  | संगीत | 27 Dec, 7:00 pm |
  | वैदिक विवाह | 28 Dec, 9:00 am |
  | शुभविवाह | 28 Dec, 7:00 pm |

- **Venue** with a Google Maps link.
- **Photo gallery** (क्षणचित्रे).

## Run it locally

Open `index.html` in a browser. To test on a phone on the same Wi-Fi:

```sh
python -m http.server 8000
# then open http://<your-PC-IP>:8000 on the phone
```

## Files

| File | Purpose |
|---|---|
| `index.html` | All content and inline SVG artwork |
| `style.css` | Layout, themes per event card, animations |
| `script.js` | Opener, music, scratch card, countdown, gallery, scroll animations (GSAP) |
| `ill3d.js` | 3D rings on the साखरपुडा card (three.js), with an SVG fallback |
| `*.webp`, `ganeshaPNG.png` | Compressed artwork and photos used by the page |
| `audio/` | Background song |

GSAP and three.js load from CDNs, so the animations need an internet connection. Without one, the content still shows without motion.

## Editing

- **Dates, times, text:** edit `index.html`. All copy is in Marathi.
- **Countdown target:** `WEDDING` near the top of `script.js`.
- **Card colours:** the `.ev-<function>` rules in `style.css`.

Guests with *reduce motion* turned on get a calm, still version of the page.
