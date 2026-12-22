# 23 - Rating systems by country, and watersheds

*Question: age ratings are not universal - what do the major systems encode, how do
descriptors and scheduling rules (watersheds) actually work, and how should a guide
present them without hardcoding one country's scale?*

## Distilled guidance - do / don't

**Do**

- Treat ratings as locale data: map the *local* system's categories and descriptors;
  never present one country's severity scale as universal.
- Show descriptors (violence/language/sex/context in plain words), not just the age
  number - the number alone doesn't tell a parent *why*.
- Make "unrated/unknown" an explicit policy (block vs allow), never a silent default.
- Use scheduling (watershed-style) and locking (PIN/profile caps) as separate tools:
  one governs *when*, the other *who*.
- Keep the rating visible at decision time (guide focused surface, details), not
  only as a transient on-screen bug during playback.

**Don't**

- Don't hardcode one severity ladder (e.g. U<PG<12<15<18) as if it were world truth -
  US TV ratings, BBFC film classes, and PEGI games ratings are different systems
  with different breakpoints.
- Don't encode ratings as colour alone, or assume icons are self-explanatory.
- Don't let a watershed be the only child protection (it doesn't apply to on-demand,
  and strongest material still follows it).
- Don't hide missing-rating items by omission - that's a policy choice; label it.

**Assumptions & limits**

- This doc covers film/TV age systems (BBFC, US TV Parental Guidelines) and UK
  scheduling regulation. Games (PEGI/ESRB) and other national film boards follow
  similar patterns but each has its own categories.
- Ratings accuracy is itself contested (US oversight reviews below) - treat source
  ratings as claims to display, not ground truth to trust blindly.
- Watershed rules are broadcast regulation; on-demand/streaming services use
  PIN/profile gating instead (doc 18).

## BBFC (UK, films/video)

Categories (https://www.bbfc.co.uk/our-age-ratings):

- **U (Universal)** - suitable for all; children's content within a positive framework.
- **PG (Parental Guidance)** - general viewing; may unsettle younger/sensitive children.
- **12A/12** - not generally suitable under 12 (12A cinema admits under-12s only with an adult).
- **15** - no one under 15 may see/rent/buy.
- **18** - adults only. **R18** - legally restricted to licensed premises/shops.

Each category carries per-issue guidance (language, violence, sex, nudity, drugs,
threat, discrimination, dangerous behaviour…) - e.g. at PG: mild bad language only,
sexual activity implied/discreet/infrequent, threat not prolonged or intense
(https://www.bbfc.co.uk/rating/pg). Ratings are also tied to *distribution method*
(cinema vs physical/VOD vs streaming may use different marks of the same scale)
(https://www.bbfc.co.uk/rating-use). Guidelines are periodically rebuilt from public
consultation and research (https://www.bbfc.co.uk/what-we-do/classification-guidelines).

## US TV Parental Guidelines

Age categories (TV-Y, TV-Y7, TV-Y7-FV, TV-G, TV-PG, TV-14, TV-MA) plus content
descriptors **D** (suggestive dialogue), **L** (coarse language), **S** (sexual
situations), **V** (violence), **FV** (fantasy violence)
(https://www.fcc.gov/consumers/guides/v-chip-putting-restrictions-what-your-children-watch;
https://www.tvguidelines.org/ratings.html).

- Ratings apply **episode by episode** (same series, different ratings), and the same
  programme can carry different ratings in different edits/windows
  (https://www.tvguidelines.org/ratings.html).
- Display convention: icon top-left for the first 15 seconds, after breaks, and at
  each hour boundary for long programmes (same source) - a *recognition* pattern
  (icon + descriptors), not a persistent label.
- Blocking is hierarchical: blocking TV-14 also blocks TV-MA
  (https://www.tvguidelines.org/resources/TV_Parental_guidelines_Brochure.pdf).
- Accuracy is contested: the FCC's own oversight review records long-running
  criticism that ratings are applied inconsistently and can mislead
  (https://docs.fcc.gov/public/attachments/DA-19-423A1.pdf §5) - a caution against
  treating any rating field as infallible metadata (doc 21).

## Watershed (UK scheduling regulation)

- The watershed begins at **21:00** (20:00 for premium subscription film services
  without mandatory daytime protection); material unsuitable for children should
  not generally be shown before 21:00 or after 05:30
  (https://www.ofcom.org.uk/tv-radio-and-on-demand/broadcast-standards/what-is-the-watershed;
  rules text: https://www.ofcom.org.uk/tv-radio-and-on-demand/broadcast-standards/section-one-protecting-under-eighteens).
- Transition must not be unduly abrupt; strongest material belongs later in the
  evening (same sources).
- "Appropriate scheduling" weighs content nature, likely child audience (school
  times, weekends, holidays), start/finish times, channel identity, and audience
  expectations for that slot (Section One, rule 1.3 meaning).
- Public understanding is high: Ofcom surveys report ~93% of the public understand
  the watershed and ~74% think 21:00 is right (76% of parents)
  (https://www.ofcom.org.uk/tv-radio-and-on-demand/broadcast-standards/what-is-the-watershed).
- Watershed ≠ lock: it's a scheduling convention for linear broadcast. On-demand
  equivalents are PINs, profiles, and rating caps (doc 18) - conflating the two
  produces either over-blocking (adults locked out of their own schedule) or
  under-protection (kids facing adult content at 15:00 on demand).

## Applying this

1. Store the rating *system* alongside the rating (source country/system + category
   + descriptors); map to your internal severity ladder per locale, never globally.
2. Display descriptors in words in the focused/details surface ("strong language,
   sexual references") - age numbers alone don't inform.
3. Unrated/missing metadata gets an explicit policy (allow / block / flag), visible
   in settings, per doc 21.
4. Implement scheduling protection (watershed-style) and access protection (rating
   cap/PIN) as separate, composable controls.
5. In guides, ratings belong to the focused programme's details (doc 12), with the
   icon reserved for playback moments - mirroring how broadcast actually presents them.

## Sources

- BBFC - *Our Age Ratings*: https://www.bbfc.co.uk/our-age-ratings
- BBFC - *Rating use* (distribution-specific marks): https://www.bbfc.co.uk/rating-use
- BBFC - *Classification Guidelines* (consultation/research basis):
  https://www.bbfc.co.uk/what-we-do/classification-guidelines
- FCC - *The V-Chip* (consumer guide to ratings/descriptors):
  https://www.fcc.gov/consumers/guides/v-chip-putting-restrictions-what-your-children-watch
- TV Parental Guidelines - *Ratings* (episode-level application, icon display):
  https://www.tvguidelines.org/ratings.html
- FCC DA-19-423 - *Report on TV Ratings* (accuracy debate):
  https://docs.fcc.gov/public/attachments/DA-19-423A1.pdf
- Ofcom - *What is the watershed?*:
  https://www.ofcom.org.uk/tv-radio-and-on-demand/broadcast-standards/what-is-the-watershed
- Ofcom - *Section One: Protecting the under-eighteens* (scheduling rules):
  https://www.ofcom.org.uk/tv-radio-and-on-demand/broadcast-standards/section-one-protecting-under-eighteens
- Related docs: [08](08-errors-loading-sign-in-settings.md) ·
  [12](12-epg-design.md) · [18](18-multi-user-profiles-and-kids.md) ·
  [21](21-metadata-quality.md)
