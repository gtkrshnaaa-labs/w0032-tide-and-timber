# Design Audit and Credibility Refinement: w0032-tide-and-timber

## 1. Scope

This audit reviews the shipped visual system for the Sea kayak tours site against real-world sector expectations. The 3D renders are treated as placeholder illustrations that clients will replace with real photography, so every image slot must remain neutral, photo-ready, and independent of decorative frame styling.

## 2. Credibility Findings

- Poster-scale Sora headline, rotated hero card, hard offset shadows, rubber stamp, and coral utility blocks made a safety-led outdoor operator feel like a zine.
- Thick 2px ink outlines and sharp square controls read as decorative rather than trustworthy for first-time paddlers comparing trip details and prices.
- Three.js renders sat inside busy radial and offset frames that would clash with real coastal photography.

## 3. Revised Art Direction

Coastal editorial: deep pine, salt paper, muted terracotta, Lora display serif, Inter body, hairline borders, soft ambient shadows, 8px controls, neutral photo-ready frames.

## 4. Changes Applied

- Replaced poster typography with Lora 500 headlines and calmer scale across all page heroes and articles.
- Removed hero stamp, rotated frame, hard offset shadows, dotted rule, and thick ink outlines; rebuilt cards and forms with hairline borders and soft radii.
- Light translucent header with underline active state, quiet condition bar, and restrained dark-teal CTA band.
- Standardised image slots on neutral sage gradients with contain framing so real trip photography can drop in without layout changes.

## 5. Photo-Ready Image Contract

All hero, card, journal, and detail image containers use restrained neutral gradients, consistent border radii, and `object-fit: contain` presentation. Replacing a Three.js PNG with real photography only requires updating the image file and, where appropriate, switching the object-fit treatment to `cover`.

## 6. Verification

- Playwright functional, accessibility, and responsive suite passes 10/10.
- Evidence package recaptured at revision 2 with fresh screenshots across desktop and mobile states.
