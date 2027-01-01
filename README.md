# 🚨 PROJECT ARCHIVED — SHUT DOWN 🚨

**Some** are forcing me to shut this project down. That's all I will say.

I built something that was simply too fast, too free, and too self-hosted for comfort. And with where AI is heading, this project was on track to become something they really didn't want: a fully self-hosted, AI-powered Netflix-like experience running on your own hardware, your own IP, for $0.

So here we are. **Some** made it very clear this needs to stop. And I'm not going to fight a war I didn't ask for.

---

### What Made This Project Dangerous (The Features They Didn't Like)

Before it gets archived, let the record show what this thing could do:

- **Sub-Second Stream Resolution:** VidRock HLS lookups resolved in 400–900 ms. Miruro anime returned 19 streams + 57 subtitles in under 1 second. No buffering. No waiting. Just instant playback.
- **Two-Tier Caching (RAM + SQLite WAL):** Repeat lookups returned in ~1 ms. Stale-While-Revalidate refreshed streams silently in the background without ever blocking playback.
- **Zero-Copy HLS/DASH Proxy:** Rewrote playlists and proxied segments in pure RAM. No media ever touched disk. Adaptive parallel HTTP Range ring-buffer for smooth seeking on high-bitrate files.
- **Resolution-First Ranking + Audio Filtering:** 2160p > 1080p > 720p > 480p, always. Non-English dub blocklist with 30+ language keywords. Dual-Audio and Original tracks preserved automatically.
- **Netflix-Style Auto-Failover:** Ranked mirror groups with `bingeGroup` hints so Stremio automatically fell back to the next stream if a CDN died. EWMA latency-scored host pools.
- **One-Command Install, Any Platform:** Windows, macOS, Linux, Raspberry Pi, Android (Termux), Docker. SHA-256 verified binaries. 64-char secret key. HTTPS tunnel printed and ready to paste. Zero accounts. Zero telemetry. $0 forever.
- **Universal Nuvio Plugin (ES5 + QuickJS):** Ran on Android, Android TV, LG webOS, Samsung Tizen, and Desktop. Precomputed AES-256-CTR S-box. 5.6× faster crypto on cold TV CPUs. UTF-16 sort fix so #1 always stayed #1.
- **Self-Hosted on YOUR Residential IP:** No datacenter. No cloud billing. No rate limits. No single point of failure. Your laptop, your Pi, your phone. Your rules.

And with AI? This was heading toward **automated provider discovery, intelligent quality verification, and a fully self-hosted Netflix-like UI.** All free. All local. All yours.

**Some** decided that future shouldn't exist.

---

### What Happens Now

- **No more updates. No more fixes. No more providers.**
- Both repositories are **Archived (Read-Only).**
- The code stays **MIT Licensed.** Fork it. Study it. Build on it. The architecture docs, benchmarks, and tests are all still here.
- I will not be responding to issues, PRs, or DMs about reviving this project.

Thank you to every single person who starred, forked, tested, and believed in this. We proved that one person with Rust, Tokio, and a laptop could outperform entire server farms.

The house always wins. But for a few weeks, we played their game and we played it fast. 🍻

*— Boss17536*

---

# MovieBox Fast — Unified Nuvio Plugin (English-First)

Version **1.4.2** — Zero-server, **one-link**, **single-section** local plugin for **Nuvio** (`NuvioMobile`, `NuvioTV`, `NuvioTVSmart` webOS 5+/Tizen 5.5+, and `NuvioDesktop`).
Runs directly on your device using your own residential IP — no terminal, no PC server, no cloud hosting limits, **$0 forever**.

> **⚠️ Beta Notice**
>
> This project is currently in **Beta** and still lacks customization options such as **audio selection**, **quality selection**, and other preferences. These and many more features are planned for upcoming updates.
>
> - **Slowness / Heavy Traffic:** Streams or lookups can occasionally be slow under heavy use. If you want maximum speed and control, you can **self-host** your own instance using the guide in [Boss17536/moviebox-stremio-addon](https://github.com/Boss17536/moviebox-stremio-addon).
> - **First-Time Plugin Install:** After installing the plugin for the first time, if it feels slow, **wait 2–3 minutes** and then try again.
> - **More Coming Soon:** Stay tuned for upcoming updates — faster performance and new features are on the way.

## Plugin Install Link (for Nuvio)

1. Open **Nuvio** → **Settings** → **Plugins** (or **Local Scrapers**)
2. Paste one of the links below and tap **Add** / **Refresh**:
   - **Direct manifest link:**
     ```text
     https://raw.githubusercontent.com/Boss17536/moviebox-nuvio-plugin/main/manifest.json
     ```
   - **Repo base link (if your Nuvio version asks for the repo root):**
     ```text
     https://raw.githubusercontent.com/Boss17536/moviebox-nuvio-plugin/refs/heads/main
     ```
3. You get **one single section (`MovieBox Fast`)** that resolves **3–4 quality streams** (`1080p`, `720p`, `Lyra 720p` backup, `360p`) in **2 HTTP calls** on typical hits and keeps `#1` strictly at the top.

## What Changed in v1.4.2

- **VidRock-only active source (dead fallbacks disabled):** Runs **VidRock (`Astra` + `Lyra`)** directly — 1 API call + 1 `<1 KB` `Astra` master `#EXTM3U` check emits all distinct quality tiers (`1080p` / `720p` / `480p` / `360p`) plus `Lyra` backup in **2 total HTTP calls**. Dead `Vidora Prism` (`atlantic.bz` block slate) and `MovySX` (upstream timeouts) fallbacks are disabled by default.
- **Non-English audio keyword filter + resolution-first sort:** Drops pure non-English dubs (Hindi, Tamil, Telugu, French, German, Spanish, etc.) while keeping English, Original, Unknown, Dual-Audio, and Japanese anime tracks, sorted strictly highest resolution first (`2160p > 1080p > 720p > 480p > 360p`).
- **5.6× faster AES-256-CTR:** Precomputed S-box and key schedule constants + loop-free `MixColumns` (zero runtime key expansion on cold QuickJS / TV CPUs).
- **Universal ES5 + Promise chains:** Compatible with `NuvioMobile` QuickJS, `NuvioTV` timerless QuickJS, `NuvioTVSmart` (LG webOS 5+/6+, Samsung Tizen 5.5 Node 4.4.3 / 6+), and `NuvioDesktop`.
- **NuvioMobile UTF-16 sort fix:** Labels start with ascending ASCII rank (`"1. ⚡ MovieBox Fast • 1080p"`, `"2. MovieBox Fast • 720p"`) so `#1` always renders at the **top** under `StreamFetchSupport.kt`'s UTF-16 sort.

## Intentionally Skipped / Disabled

- `Vidora Prism` (`atlantic.bz` unauthorized-streaming block slates) & `MovySX` (consistent upstream timeouts): disabled by default (`ENABLE_VIDORA=false`, `ENABLE_MOVYSX=false`).
- `VidRock Nova` (`planetaryodyssey.xyz`): `HTTP 403` without `Referer` + 64-byte PNG/WebP-wrapped segments.
- `VidGold`: verified 3-hop `d.whysosigmabro.cfd` → `HTTP 403`.
- `AnimeYubi`: `tmdbId` requires a 3-hop chain (`3.8–4.3s` total) + fragile multi-arc matching, whereas `VidRock Astra`/`Lyra` already hit `3/3` anime tests in `~400ms`.

## Local Test

```bash
node test.js
```

Measures exact HTTP `fetch()` call count + serial-sum latency per title, asserts `NuvioMobile` UTF-16 sort order (`#1` stays at index 0), verifies zero `Nova` URLs and real `0x47` MPEG-TS `206` on emitted `VidRock` streams, tests timerless `NuvioTV` QuickJS mode, verifies dead fallbacks stay disabled (`calls=1` on miss), and unit-tests the non-English keyword filter + resolution-first sort.

## Disclaimer

For educational and personal use only. Users are responsible for how they configure and use third-party sources in their jurisdiction.
