# Puran Dubey: Portfolio

My portfolio as a night train. You scroll along the coaches, and each window shows a project. The trip ends at a station at sunrise.

**Live site:** https://purandubey.netlify.app

![Home page with a train crossing a bridge at night](img/share.jpg)

## Features

- 3D scene drawn in code: train, bridge, hills, sky and water with live reflections
- The camera follows the scroll, and night turns to morning on the way
- Separate layout for phones, and lower detail on slower devices
- Works without 3D too: projects then show as normal pictures
- Respects the reduced motion setting

## Tech stack

HTML, CSS, JavaScript (ES modules), Three.js, GLSL, GSAP, ScrollTrigger, Lenis

## Run it

There is no build step. Start any static server in this folder:

```bash
npx serve
```

## Folder guide

| Path | What is in it |
|---|---|
| `index.html` | All the text and links |
| `css/style.css` | Layout and type |
| `js/scene.js` | The 3D world and camera |
| `js/main.js` | Smooth scroll and page behaviour |
| `vendor/` | Three.js, GSAP and Lenis |
