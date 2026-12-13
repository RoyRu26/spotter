# Product

<!-- impeccable:product-schema 1 -->

Full functional detail lives in a private product spec (`SPEC.md`, not committed). This file holds the durable product context design work needs.

## Platform

web

Mobile-first responsive web app that should feel like a native app on a phone. The admin console is a protected area of the same site, used on desktop. Native iOS/Android apps are a later phase.

## Stack

Next.js + TypeScript + Tailwind; Supabase (Postgres, auth, file storage, Row Level Security); email and Web Push notifications; deployed on Vercel. Confirmed by the user, as proposed in SPEC.md.

## Users

Three roles. One role per account; a coach who also wants to train opens a separate client account.

- **Client (primary):** people who want to start or return to a sport: adults, athletes, parents of children. Often beginners who don't know where to start, what gear they need, or which coach fits their level. Job: find a suitable coach nearby at a fair price, and book a first session with confidence.
- **Coach:** independent personal or group coach in any sport. Usually has no website or meaningful audience of their own. Job: get a credible page with no setup effort, receive booking requests, manage availability and sessions.
- **Admin:** Spotter staff. Job: approve coach pages and certificates, handle reports, hide content, suspend users.

## Product Purpose

A two-sided marketplace connecting people who want to start training with personal and group coaches. Clients find a coach via advanced search and filters; each coach gets a uniform in-app landing page that brings them clients.

MVP success means proving that clients find and book coaches through the app, and that coaches are willing to open a page and accept bookings through it. Pilot targets (proposed, to be revised after interviews): 20 approved coach pages; 50+ booking requests in the first month; 60%+ of requests approved within 24h; a third of clients book a second session in-app; half of completed sessions get a review.

## Positioning

Two things a Google search, Facebook group or coach's Instagram can't offer together:

1. **A client channel for coaches who don't have one.** A coach gets a finished, credible page and incoming requests without building a site or audience. New coaches are not buried: with no reviews they show a "New on Spotter" label instead of a zero rating.
2. **Built for beginners.** Filters answer beginner barriers directly: level, "the coach brings the equipment", location type (at the coach's, at my home, outdoors, online), format, and price. Uniform pages make coaches easy to compare.

Supporting trust mechanisms: admin-checked certificates ("Verified certificate" badge), and reviews only from clients whose session actually took place.

## Operating Context

- Core journey: booking request → coach approves within 24h (otherwise it expires) → session → coach marks the session as held / not held → client may review within 14 days.
- Payment happens outside the app in the MVP; in-app payment and commission arrive in phase 5.
- Contact details and training address are revealed to both sides only after a booking is confirmed.
- Push reminders 24h and 2h before a session; coaches are notified of each new request.
- Client navigation: Search, Bookings, Profile. Coach: Bookings, Calendar, My page, Profile.
- Launch scope: one sport in one region, about 20 active coaches. The product is built for all sports; expansion adds sports and regions without code changes. Launch sport and region are still undecided.

## Capabilities and Constraints

- 13 app screens plus a web admin console (see SPEC.md, screens section).
- Coach page is a fixed template built from fields. Coaches may only choose a cover image, one accent color out of 6, and gallery order. They cannot change fonts, layout or field order. Every page must therefore look good with any of the 6 accents and with missing optional fields (bio, gallery, video).
- Sensitive edits (certificates, children audience, name) send a page back to approval; price and bio edits publish immediately.
- Sport is the only required search filter. Empty results suggest removing the most restrictive filter with a live count.
- Children audience is disabled in the MVP pending legal review.
- Language: English, LTR (decided December 2026: the product is presented in English). Structure stays ready to add Hebrew (RTL) later: logical CSS properties only, all labels in one file.
- Performance: search results under 1s for 1,000 coaches; list images resized before display.
- Out of MVP: in-app payment and commission, full chat, subscriptions and punch cards, AI-written page draft, client web app beyond the mobile web.
- Open decisions: launch sport and region; chat in MVP vs. the booking message; commission rates; payment provider; legal applicability of the background-check law to independent coaches; AI page draft later.

## Brand Commitments

Name: **Spotter**. Visual direction is the motorsport "driver card" world in `src/app/globals.css`: black track, Anton display type, electric blue (#2F6BFF) as the single action colour. No logo yet.

## Evidence on Hand

None yet: no real coaches, reviews, photos, testimonials, ratings or usage data. Design and demo content must not present invented coaches, reviews or numbers as real; placeholders must read as placeholders.

## Product Principles

1. **Lower the barrier to the first session.** Every screen should help a hesitant beginner answer "is this for me, what do I need, how much, where" and act.
2. **Comparable by design.** Uniformity of coach pages is a feature; personal expression is limited to what doesn't break comparison.
3. **Trust is earned, not claimed.** Ratings come only from completed sessions, certificates are checked, contact details are protected until a booking is confirmed.
4. **Fair to new coaches.** Absence of reviews is shown as "new", never as failure.
5. **Built for all sports, launched in one.** Nothing in the product or visuals should be specific to the pilot sport.

## Accessibility & Inclusion

Support system text size, sufficient color contrast (including across all 6 coach accent colors), and screen-reader labels on every button. English LTR, with the layout kept ready for Hebrew RTL.
