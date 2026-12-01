# Responsive plan

**Status:** plan only. No site code has changed.

## Goal

The site should read as the same design on every screen, from a 320px mobile to an ultrawide monitor.

"The same" means the same **proportions and composition**, not the same pixel sizes. The laptop layout (1280 x 720) is the reference, and it should not visibly change.

## How it behaves today

Measured in headless Chrome, in dark mode, at ten screen sizes. Real devices, light mode and high-density screens were not part of this check.

| Screen | Size | Front phone | Share of width | Phone row fits screen height |
|---|---|---|---|---|
| Small mobile | 320 x 568 | 182px | 57% | Yes |
| Android | 360 x 800 | 216px | 60% | Yes |
| iPhone | 390 x 844 | 234px | 60% | Yes |
| Large mobile | 430 x 932 | 258px | 60% | Yes |
| Mobile, landscape | 844 x 390 | 125px | 15% | **No** (436px row, 390px screen) |
| Tablet | 768 x 1024 | 300px | 39% | Yes |
| Tablet, landscape | 1024 x 768 | 246px | 24% | Yes |
| Laptop | 1280 x 720 | 230px | 18% | Yes |
| Desktop | 1920 x 1080 | 300px | 16% | Yes |
| Ultrawide | 2560 x 1080 | 300px | 12% | Yes |

No size had sideways scrolling.

### Problems found

1. **Side phones are mostly cut off on mobile.** On a 390px screen only about a quarter of each side phone shows, so the three-phone ring doesn't read as a ring.
2. **The fluted glass changes with screen width.** It always draws about 75 flutes across the screen (`size: 0.64`). That is about 5px per flute on a 390px mobile, 17px on a laptop and 34px on an ultrawide. Mobile gets fine pinstripes.
3. **The 3D effect doesn't scale.** `PERSPECTIVE` (1200px) and `BACK_DEPTH` (650px) are fixed, so the ring's depth differs between phone sizes.
4. **The gap between phones jumps.** It switches from 32px to 96px at 640px wide.
5. **Shadows are fixed heights.** Our Work's 480px fades are 57% of a 844px-tall mobile, and taller than a landscape mobile's whole screen.
6. **Controls are small to tap.** The light/dark button is 24 x 24px. The sound button is 13% of the phone's width: about 30px on an iPhone and 16px in landscape. Footer icons are drawn at 20px.
7. **The tagline wraps** to two lines at 320px.
8. **Landscape mobile** gets a tiny phone, and the row still doesn't fit.

## Approach

**One measure drives everything in Our Work: the front phone's width (`--phone`).** Gap, depth, flute width and the sound button all follow it, so they shrink and grow together. Text scales smoothly with `clamp()` instead of jumping at breakpoints.

## Phase 1: phones and ring

Files: `components/work/PhoneShowcase.jsx`

**Phone width**

```
--phone: clamp(150px, min(46vw, 32svh), 300px)
```

| Screen | Now | Planned |
|---|---|---|
| 320 x 568 | 182px | 150px |
| 360 x 800 | 216px | 166px |
| 390 x 844 | 234px | 179px |
| 430 x 932 | 258px | 198px |
| 768 x 1024 | 300px | 300px |
| 1280 x 720 | 230px | 230px (unchanged) |
| 1920 x 1080 | 300px | 300px (unchanged) |

**Gap and depth, as multiples of the phone width**

| Value | Rule | Note |
|---|---|---|
| Distance between phones | 1.15 x phone on mobile, rising smoothly to 1.42 x phone from 1024px | 1.42 matches the laptop today |
| `PERSPECTIVE` | 5.2 x phone | Equals 1200px on the laptop |
| `BACK_DEPTH` | 2.8 x phone | About 650px on the laptop |

Expected result at 390px: roughly 60% of each side phone visible, up from about 25%. This is calculated, and must be confirmed in screenshots.

**Trade-off:** the front phone gets about 23% smaller on mobile, so text inside the videos is harder to read. See decision 1.

**Very wide screens:** keep the 300px cap for now. See decision 3.

## Phase 2: backgrounds

### Fluted glass

Files: `components/work/WorkGlassShader.jsx`, `WorkBackdrop.jsx`

Tie the flute width to the phone width. The laptop shows a flute of about 17px beside a 230px phone, so:

```
flute width  = clamp(11px, phone width / 13.5, 24px)
flute count  = background width / flute width
u_size       = (200 - flute count) / 195     (kept between 0 and 1)
```

- `200` and `195` come from the library's own formula: `count = mix(200, 5, u_size)`.
- Recalculate when the background is resized or the device is rotated.
- Check `distortion`, `highlights` and `shadows` again on mobile. Adjust only if screenshots show a difference.

### Gradient

- On tall screens the gradient is cropped to fill (`fit: cover`), so less color may show. Compare 390 x 844 with the laptop over a full animation cycle.
- If needed, change `u_scale` for portrait screens only.
- Compare grain on 2x and 3x screens. It may look finer than on the laptop.

### Header and footer ribbon

Files: `components/hero/ribbon-field/`, `HeroVisual.jsx`

- Compare dot size and ribbon position at 320px, 390px and laptop width, in both themes.
- Light mode uses the local copy, where dot size can be changed. Dark mode uses the library component, so first check which settings it offers.
- Keep dots from running behind the tagline and footer text where possible.

### Light mode dot grid

- `.work-dots` has fixed spacing. Check it beside the smaller phones, and scale it only if it looks coarse.

### Edge shadows

Files: `index.css`, `sections/Hero.jsx`, `Footer.jsx`, `OurWork.jsx`

Limit each height by screen height. The laptop stays the same.

| Shadow | Now | Planned |
|---|---|---|
| Hero bottom, footer top | 224px | `min(14rem, 31svh)` |
| Footer bottom | 288px | `min(18rem, 40svh)` |
| Our Work, dark | 480px | `min(30rem, 67svh)` on landscape and desktop; try `min(30rem, 42svh)` on portrait |

## Phase 3: text, logo and spacing

Files: `sections/*.jsx`, `PhoneShowcase.jsx`, `LogoMorph.jsx`

| Text | Smallest | Largest (laptop, unchanged) |
|---|---|---|
| Our Work | 28px | 36px |
| Row headings | 22px | 30px |
| Video names | 16px | 20px |
| Tagline | 14px | 18px, on one line at 320px |

- **Logo:** scale the "C" smoothly (about 112px to 176px). The "cognitiv" wordmark already scales. Keep the 20px gap above the tagline, and recheck the opening zoom, which measures the "C".
- **Spacing:** reduce the gap between rows (96px), the space above and below the phones (56px) and section padding on small screens.
- Never let a long video name widen the page.

## Phase 4: touch and mobile browsers

Files: `ProjectVideo.jsx`, `ThemeToggle.jsx`, `SocialBadges.jsx`, `index.html`

- Give every control a tap area of at least **44 x 44px**. The visible icon can stay small.
- Sound button: never smaller than 28px visible. The space under a 9:16 video is only about 33px on a 150px phone, so check that it doesn't cover the video.
- Add `viewport-fit=cover` and safe-area padding, so the notch and home bar don't cover the theme button or footer.
- Keep up-and-down swipes on the phones scrolling the page.

## Phase 5: landscape mobile

For screens shorter than 500px:

- Use smaller headings and less space above and below the phones.
- Keep the phone at least 150px wide.
- Let the row be a little taller than the screen. Fitting it completely would make the phone about 125px, too small to watch.

## Phase 6: speed on mobile

- All three UI/UX videos load when the page opens. Load them only when the visitor gets near Our Work.
- Total video is about 14 MB. Consider smaller copies for mobile, and loading less when the browser asks to save data.
- Measure the glass background with swiping on a mid-range Android. If it stutters, try in this order: lower resolution, pause during swipes, then a still image on mobile.

## Order of work

| Step | Work | Check before moving on |
|---|---|---|
| 1 | Phase 1 | Ring looks right at all ten sizes; swiping still works |
| 2 | Phase 2 | Glass and ribbon look alike on mobile and laptop |
| 3 | Phase 3 | No wrapping or overlap at 320px |
| 4 | Phases 4 and 5 | Tap areas measured; landscape usable |
| 5 | Phase 6 | Tested on real devices |

Commit after each step, so any one of them can be undone.

## Done when

- [ ] No sideways scrolling from 320px to 2560px
- [ ] Both side phones are clearly visible on every portrait mobile
- [ ] Flutes keep a similar size compared with the phone on every screen
- [ ] 1280 x 720 and 1920 x 1080 look the same as before
- [ ] Every control has a tap area of at least 44 x 44px
- [ ] The tagline stays on one line at 320px
- [ ] Rotating a device redraws the layout and background correctly
- [ ] Checked in light and dark mode
- [ ] Swiping, video playback and sound work on a real iPhone (Safari) and a real Android (Chrome)

## Test sizes

320 x 568, 360 x 800, 390 x 844, 430 x 932, 844 x 390, 768 x 1024, 1024 x 768, 1280 x 720, 1920 x 1080, 2560 x 1080.

Take before and after screenshots at each size, in both themes. Browser screen simulation can't confirm touch feel, Safari behavior or speed, so real devices are required.

## Decisions needed

1. **Phone size on mobile.**
   - A: 46% of the screen width, with more of the side phones showing. **Recommended.**
   - B: keep 60%, which is easier to watch, but the sides stay mostly hidden.
   - C: an exact miniature of the laptop layout with all three phones fully visible. The front phone would be only about 120px on a 390px screen.
2. **Flute size.** Follow the phone's size (**recommended**), or keep the same number of flutes on every screen, which is how it works now.
3. **Very wide screens.** Keep phones at 300px at most (**recommended** for now), or let the whole ring grow.
