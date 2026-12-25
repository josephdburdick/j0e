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
        alt: "The Pooltabl.es homepage: find the specialists who move or fix pool tables in your city and what they charge, with a service and city search"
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
    result: 6,007 motorcycle miles and 50 stops in 4 countries, as of December 24, 2026.
    ask: Taking a trip people will want to follow? I'll build the map.
    build:
      title: How it's built
      items:
        - name: The delay runs on the server
          note: Johnny picks how far behind the public map runs. The server leaves out every location newer than that before it answers, so a visitor's browser never receives one. Share cards and the feed are read through the same delay.
        - name: A card for every stop
          note: Each post, stop and story has a Share button, and its link shows that stop's photo when pasted into a message. A stop with no photo gets a drawing of the route so far.
        - name: The route follows the road
          note: Each leg on the bike is routed once with the free OSRM router and stored. The mileage doesn't read the roads, so the total didn't change.
        - name: Posting with no signal
          note: Photos and words wait on his phone and go out when the signal comes back, dated to the moment he tapped Post.
        - name: Photos carry no location
          note: His phone redraws each photo before it uploads, which drops the GPS data the camera wrote into the file.
        - name: A link for each person
          note: Everyone in the family gets their own, and Johnny can turn one off without touching the rest. The database keeps only a hash of each link.
        - name: Honest miles
          note: Only the motorcycle counts. Flights, ferries and buses are drawn on the map and add nothing to the total.
        - name: Free to run
          note: It's built to stay on Cloudflare's free plan. The map is MapLibre with OpenFreeMap tiles, and notifications are web push, so there's no bill for maps, texts or email.
  - name: Kate French
    slug: kate-french
    screenshots:
      - src: /assets/images/shots/kate-french-desktop.webp
        capture:
          url: https://katefrench.me/
          scheme: light
        kind: desktop
        url: katefrench.me
        width: 1440
        height: 900
        alt: "Kate French's homepage: her portrait beside a short introduction, above four sales numbers that start with 1 in 4 meetings becoming a client"
      - src: /assets/images/shots/kate-french-contact-mobile.webp
        capture:
          url: https://katefrench.me/contact
          scheme: light
        kind: mobile
        width: 804
        height: 1556
        alt: "Kate French's contact form on a phone, step 1 of 5: What brings you here?"
    tagline: A personal site that books her sales calls.
    description: >
      Kate signs New York venues and event organizers to a ticketing platform.
      Her site opens with her numbers, saves inquiries as leads, and lets a
      visitor ask for a call at a time her calendar is free. She approves each
      call from her email and edits the site from her phone.
    status: Live · Dec 2026
    links:
      - url: https://katefrench.me
        label: katefrench.me
    tags: [Vite, React, Hono, Cloudflare Workers, D1, three.js]
    quote:
      text:
      by: Kate French
    ask: Want a site that books your calls? I'll build it.
    build:
      title: How it's built
      items:
        - name: Saved first, emailed second
          note: An inquiry goes into the database before the email goes out. If the email fails, Kate still has the lead.
        - name: Only times she's free
          note: The form offers open times from her Google Calendar. If the calendar can't be read, it offers no times instead of wrong ones.
        - name: Nothing books itself
          note: Kate gets Confirm and Decline links by email. Confirm checks the calendar again, creates the event with a Google Meet link and emails the visitor. If the time doesn't suit her, she can suggest another.
        - name: An editor on her phone
          note: One private link opens it, with no account to set up. She can change her numbers, the homepage text and her resume, and read her leads. The database keeps only a hash of the link.
        - name: A city made of her numbers
          note: Buildings on a 10 by 10 grid light up to show each result. The three.js code loads only when the city is near the screen, and a flat grid takes its place where 3D can't run or motion is turned off.
  - name: Betania
    slug: betania
    screenshots:
      - src: /assets/images/shots/betania-desktop.webp
        kind: desktop
        url: betania.me
        width: 1440
        height: 900
        alt: "Betania's homepage in green and pink, with one of her paintings: a red-haired figure with green wings curled inside an oval"
      - src: /assets/images/shots/betania-mobile.webp
        kind: mobile
        width: 804
        height: 1556
        alt: "Betania's homepage on a phone: her name in pink, a See the work button and the same painting"
    tagline: An artist's own site, run from her phone.
    description: >
      Betania posts paintings, sketchbooks and creatures as they happen,
      including work she hasn't finished. Her old Tumblr posts came with her,
      visitors can ask for a note when something new goes up, and she picks the
      site's colors herself.
    status: Live · Dec 2026
    links:
      - url: https://betania.me
        label: betania.me
    tags: [Hono, Cloudflare Workers, D1, R2, Web Push]
    result: 92 Tumblr posts from 2010 to 2015 moved over with her.
    quote:
      text:
      by: Betania
    ask: Want a home for your art that you run from your phone? I'll build it.
    build:
      title: How it's built
      items:
        - name: Ten minutes to change her mind
          note: A new picture appears on her site at once, then waits ten minutes before it goes to her Tumblr or to anyone's phone. If she undoes it in that time, it never leaves.
        - name: No double posts
          note: When a post to Tumblr fails, the site looks for the first attempt on her blog before it tries again.
        - name: Signing in without a password
          note: She opens a private link and taps a button. The link alone does nothing, because message apps open links to make previews.
        - name: Her pictures stay hers
          note: Other websites can't embed them, apart from her Tumblr and feed readers. Known AI crawlers and bulk download tools are refused, while search engines and link previews still get in.
        - name: Notes with no sign-up, or email
          note: Visitors can hear about new art on their phone without an account or an email address. On an iPhone they add the site to the Home Screen first, because that's where notes work. Anyone who prefers email confirms their address first, and the Stop link in every email deletes it.
        - name: Fixing a post
          note: She can change the words, the hashtags or a picture's description after posting, or swap in a different picture. It keeps its place.
        - name: A backup every night
          note: New pictures and a dated copy of the data go to separate storage. The backup never deletes or replaces a picture it already has.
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
