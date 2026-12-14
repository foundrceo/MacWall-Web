# MacWall Discord vs competitors: audit and plan (14 Dec 2026)

Sources: a channel-by-channel read of the Wallspace & Dockspace, Wallper and Wallux servers (from the foundrdev account), member counts from the Discord invite API, and web research on how small product and wallpaper communities stay active.

## The field

| Server | Members | Online now | Channels | Founder activity |
|---|---|---|---|---|
| Wallpaper Engine (Windows, benchmark) | 9,168 | 1,880 | — | community-run |
| **Wallspace & Dockspace** | **4,840** | 536 | 17 | back after 2 months away; **Wallspace 2.0 shipped today** |
| **Wallper** | **2,107** | 197 | 9 | update every 2–5 weeks, quiet since 6 Nov |
| ScreenPlay (open source, has a Mac version) | 1,274 | 86 | — | — |
| Cindori (Backdrop) | 282 | 37 | shared company server | weak |
| **Wallux** | **255** | 34 | 6 | founder replies within hours |
| **MacWall** | **~190** | ~20 | 13 public | daily |

The bigger servers didn't grow because their Discord was clever. They put the invite everywhere: Wallspace links it in its site header, hero and footer, and lists "community access" as a Pro perk. Wallper links it in its footer and in every blog post.

## What each one does well

**Wallspace & Dockspace** (the main rival)
- **Building in public:** for its first 3 months it posted progress numbers every few days, with dashboard screenshots ("3 days: 1,000 users, 110 Discord members", "15,000 users, 60,000 downloads").
- **Sneak-peeks channel:** screenshots and videos of unreleased features (Frames, Dropzone Tray).
- **Release notes that credit testers by name** ("cc: @NicoT111 @___jucey…"), and early supporters got free Pro keys.
- **Giveaways:** 3 Pro licences through GiveawayBot drew 83 entries.
- **Feedback forum with Bug, Feature and Suggestion tags,** with ✅ added to the title when an item is fixed. It's busy: posts from today already have 14 replies.
- **Gamification:** a levelling bot (Arcane) gives "Level 5 / Level 15" roles that show up as their own groups in the member list.
- **Users helping each other:** #twitter-feedback collects X posts to reuse as testimonials, users built the Homebrew cask, and a #honeypot channel catches spam bots.
- **Weak spots people complain about:**
  - about half of search results are duplicate wallpapers
  - Pro users still see upsells
  - the founder vanished for 2 months, leaving bugs and refund requests unanswered

**Wallper**
- **The best release notes in the field:** plain language, "Sleep, wake, and battery — sorted", screenshot collages and a GitHub link.
- **Feedback forum with status tags:** feature, bug, approved, declined, fixed. A 🚀 reaction counts as an upvote.
- **#video-moderation:** a bot posts every reviewed upload as APPROVED or REJECTED, so creators can see the pipeline.
- **Weak spots:**
  - a 5-giveaway for "100,000 users" got only 21 entries, so the Discord is a small slice of their users
  - there's no free version
  - nothing posted for 5 weeks

**Wallux**
- **The founder thinks out loud in #ideas-and-feedback:** ranking new vs popular wallpapers, cropping for ultrawide screens.
- **Features to watch:**
  - Wallpaper Engine import
  - 4K upscaling (Pro)
  - a beta channel
  - a menu bar player
  - community playlists

## Where MacWall can win

1. **Be the dependable one.** Wallspace's users just lived through 2 months of silence and Wallper has been quiet for 5 weeks. MacWall can post visibly every week: a changelog, a wallpaper drop and a reply in #help every day. "The founder who's always here" is a real advantage.
2. **Quality over volume.** Duplicates are the top complaint in both rival servers. MacWall already removed its duplicates (audit on 14 Dec). Say so in public, along the lines of "every wallpaper checked, no duplicates".
3. **Creators first.** MacWall credits creators on every wallpaper, and #new-wallpapers now posts each new one with the creator's name. Push this further:
   - give a **Creator** role to everyone whose upload is live
   - run a monthly **contest** whose winner gets featured in the app, plus Pro
   - keep a Hall of Fame page on the site
4. **Close the feedback loop in public.** Use status tags on the feedback forum and credit requesters by name in release notes. That's the Wallspace and Wallper habit, done consistently.
5. **Spread the invite.** Put discord.gg/EbYkKAhWsG in:
   - the site header and footer
   - the app's menu
   - the onboarding email
   - every Reel caption ("full-quality wallpapers and early drops in our Discord")

## Fewer channels (proposal, not done yet)

Today there are 13 public channels. Discord's own guide says a wall of empty channels makes newcomers think no one is there. Proposed layout (9):

- **Start Here:** #rules · #announcements (pin the discount code here) · #new-wallpapers
- **Community:** #general · #show-your-setup · Lounge (voice)
- **Feedback & Help:** #help · **#feedback** forum (merges bug-reports and feature-requests, with tags Bug / Idea / Planned / Shipped / Won't do) · #wallpaper-requests forum

Removed or hidden:
- **#welcome (join log):** hide it, since the system welcome messages can go to #general.
- **#discount-code:** pin it in #announcements.
- **Office Hours (stage):** create it only when there's an event.
- **#feature-requests:** merge into #feedback.

## Rituals (one per week, on a fixed day)

- **Friday Drop:** new wallpapers post automatically, plus a pinned "pick of the week" chosen by likes.
- **Monthly "Post your desktop – <Month>" thread** in #show-your-setup. Each post must name the wallpaper.
- **Monthly wallpaper contest:**
  - one theme
  - a jury that scores against a public rubric
  - the winner gets the Creator role, Pro and a featured spot in the app
- **Release day:** sneak peeks in #announcements a few days before; release notes that credit the people who asked or tested.
- **Milestone giveaways** at 250 and 500 members, with 3 Pro licences through a giveaway bot.

## Card for #new-wallpapers

Each drop is one clean card of our own (not Wallper's field grid):
- the headline and the Wallpaper Drops ping
- a row per wallpaper: the bold name linking to its page, then "Nature · 4K · 15s loop", the creator and a small preview
- **Browse all** and **Upload yours** buttons at the end

It runs every 3 hours.
