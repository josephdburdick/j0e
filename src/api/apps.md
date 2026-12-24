---
title: Shipped
headline: Apps people can open today.
intro: >
  Designed, built, and run through Present Day. No team behind these, so every
  layer is mine.
apps:
  - name: Cue Quest Shot Clock
    slug: shot-clock
    aliases: [shot clock]
    featured: true
    screenshots:
      - src: /assets/images/shots/shot-clock-demo.webp
        kind: wide
        width: 2000
        height: 856
        alt: "Shot Clock on three devices at 26 seconds: the tablet display, the phone remote with pause and reset, and a spectator's phone with reaction buttons"
    tagline: The pool timer the whole room can watch.
    description: >
      Any spare tablet becomes the display. The person running the night
      controls it from the phone in their pocket, co-hosts can join in, and the
      crowd follows along live in their browser. It keeps counting if the wifi
      drops.
    status: iOS and Android
    released: 2026-11-02
    links:
      - url: https://apps.apple.com/us/app/cue-quest-shot-clock/id6824671081
        label: Download on the App Store
        badge:
          light: /assets/images/badges/app-store-download-en-black.svg
          dark: /assets/images/badges/app-store-download-en-white.svg
      - url: https://play.google.com/store/apps/details?id=app.cuequest.shotclock
        label: Get it on Google Play
        badge:
          light: /assets/images/badges/google-play-download-en.png
          dark: /assets/images/badges/google-play-download-en.png
          width: 564
          height: 168
    tags: [Expo, React Native, Supabase Realtime, i18n]
    build:
      title: How it's built
      items:
        - name: The display owns the clock
          note: A running clock is stored as a deadline, and the display counts down to it. The network carries commands, never ticks, so the countdown, the colors and the buzzer keep working when the venue's wifi drops.
        - name: Pairing
          note: A six-character code, shown as a QR, pairs a phone with the display. The code leaves out 0, 1, I and O because someone reads it off a screen across a dim bar. A tablet is paired once and reconnects on later nights.
        - name: Sync
          note: Supabase Realtime broadcast only. No tables, no migrations and no sign-in.
        - name: A core with no framework
          note: The timer and the protocol are plain TypeScript that may not import React Native, Expo or Supabase, and a lint rule enforces it. That keeps them testable in plain Node.
        - name: Tests
          note: They include a property test that proves the protocol settles on the same state when commands arrive duplicated or out of order.
        - name: Spectators
          note: The page the crowd follows is the static web export of the same app.
    modes:
      title: Three ways to run it
      items:
        - name: With spectators
          note: A phone in the crowd follows along and reacts.
        - name: Without spectators
          note: Just the display and the remote.
        - name: Standalone
          note: One phone is the clock and the controls.
      link:
        url: https://shotclock.cue.quest/demo
        label: Try the demo
  - name: Cue Quest
    slug: cue-quest
    screenshots:
      - src: /assets/images/shots/cue-quest-explore.webp
        kind: mobile
        width: 804
        height: 1556
        alt: "Cue Quest explore view: a map of New York crowded with pool venue clusters, 489 places in view"
      - src: /assets/images/shots/cue-quest-profile.webp
        kind: mobile
        width: 804
        height: 1556
        alt: "Joe's Cue Quest profile: Pool Passport with 61 places in 6 cities, 108 check-ins, 1,130 contributions"
      - src: /assets/images/shots/cue-quest-matches.webp
        kind: mobile
        width: 804
        height: 1556
        alt: "Cue Quest matches: a 59–58 record over 117 matches, a map of 112 played in New York, and rivalries with Kate and JohnnyShotMe"
    tagline: Find a pool table today, and someone to play.
    description: >
      A map of more than 5,500 billiard spots in over 40 cities across 16
      countries, with the players who play there. Check in, say you're free to
      play, and score the match live. Free, with no ads and no purchases.
    status: iOS, Android and web · since 2023
    links:
      - url: https://apps.apple.com/app/id6842629045
        label: Download on the App Store
        badge:
          light: /assets/images/badges/app-store-download-en-black.svg
          dark: /assets/images/badges/app-store-download-en-white.svg
      - url: https://play.google.com/store/apps/details?id=app.cuequest
        label: Get it on Google Play
        badge:
          light: /assets/images/badges/google-play-download-en.png
          dark: /assets/images/badges/google-play-download-en.png
          width: 564
          height: 168
      - url: https://cue.quest
        label: cue.quest
    tags: [Next.js, TypeScript, Supabase]
  - name: Pooltabl.es
    slug: pooltabl-es
    screenshots:
      - src: /assets/images/shots/pooltabl-es-home.webp
        capture:
          url: https://pooltabl.es/
          scheme: light
        kind: desktop
        url: pooltabl.es
        width: 1440
        height: 900
        alt: "The Pooltabl.es homepage: buy, sell, move, and repair pool tables anywhere in the US, with a service and city search"
      - src: /assets/images/shots/pooltabl-es-city-mobile.webp
        capture:
          url: https://pooltabl.es/us/ny/new-york/
          scheme: light
        kind: mobile
        width: 804
        height: 1556
        alt: "The Pooltabl.es New York City page on a phone: 13 service businesses across six categories, from repair and movers to buying consultation"
    tagline: Pool tables and the pros who move them, city by city.
    description: >
      A US marketplace for pool tables and a directory of the pros who move,
      install, and service them. Built as a static site with git as the
      database, and growing one metro at a time.
    status: Live · ongoing
    links:
      - url: https://pooltabl.es
        label: pooltabl.es
    tags: [Next.js, Cloudflare Pages, SEO]
  - name: Where Is Johnny
    slug: where-is-johnny
    screenshots:
      - src: /assets/images/shots/where-is-johnny-desktop.webp
        capture:
          url: https://whereisjohnny.com/
          scheme: dark
        kind: desktop
        url: whereisjohnny.com
        width: 1440
        height: 900
        alt: "Where Is Johnny on desktop: a globe with the route from New York down through Mexico to Havana, beside photos from day 120 in Cuba"
      - src: /assets/images/shots/where-is-johnny-mobile.webp
        capture:
          url: https://whereisjohnny.com/
          scheme: dark
        kind: mobile
        width: 804
        height: 1556
        alt: "Where Is Johnny on a phone: the globe after 120 days, 50 stops and 6,007 miles, last public stop Havana, Cuba"
    tagline: A motorcycle trip you can follow.
    description: >
      One rider, New York City to wherever the road ends. The public map runs
      a day behind to keep him safe; his family gets a private link that shows
      where he is right now.
    status: Live · Nov 2026
    links:
      - url: https://whereisjohnny.com
        label: whereisjohnny.com
    tags: [Vite, Cloudflare Workers, PWA, Maps]
upcoming:
  - stage: In stealth
    name: Rack
    note: Software for billiards venues
  - stage: In stealth
    name: Ola
    note: Software to augment mental health medical staff
  - stage: In progress
    name: OJO
    note: A phone for users unable to read
---
