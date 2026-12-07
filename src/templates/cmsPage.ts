import { config } from '../config.js';

function escHtml(v: string): string {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderCmsHtml(): string {
  const safeName = escHtml(config.hotelName);
  const safeTag = escHtml(config.hotelTag);
  const safeDesc = escHtml(config.hotelDescription);

  const clientBootCfg = JSON.stringify({
    hotelName: config.hotelName,
    clientUrl: config.clientUrl,
    avatarImagerUrl: config.avatarImagerUrl,
    badgeImageUrl: config.badgeImageUrl,
    furniIconUrl: config.furniIconUrl,
    minStaffRank: config.minStaffRank,
    daily: config.daily,
  });

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${safeName} Hotel — Classic Habbo Retro</title>
<meta name="description" content="${safeDesc} — Check in to build rooms, trade rare furni, join groups, climb highscores, and collect event badges." />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Ubuntu:wght@400;500;700&display=swap" rel="stylesheet" />
<style>
  :root {
    --sky-top: #287fc2;
    --sky-mid: #5bb6ee;
    --sky-bot: #94d8fc;
    --bg-canvas: #e3edf5;
    --ink: #1c3144;
    --muted: #556a7d;
    --white: #ffffff;
    --habbo-green-top: #00b457;
    --habbo-green-bot: #007b3a;
    --habbo-blue-top: #2c78b8;
    --habbo-blue-bot: #1f5c94;
    --habbo-orange-top: #ef8b1e;
    --habbo-orange-bot: #cf6b09;
    --habbo-red-top: #d63b3b;
    --habbo-red-bot: #aa2424;
    --habbo-slate-top: #3e576d;
    --habbo-slate-bot: #263949;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: 'Ubuntu', 'Trebuchet MS', sans-serif;
    color: var(--ink);
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    background-color: var(--bg-canvas);
    background-image: repeating-linear-gradient(
      -45deg,
      #e3edf5 0px,
      #e3edf5 4px,
      #dbe7f2 4px,
      #dbe7f2 8px
    );
  }
  a { color: #1f5c94; text-decoration: none; font-weight: 700; }
  a:hover { text-decoration: underline; }

  /* Classic Habbo Sky Banner Header */
  header.habbo-sky {
    position: relative;
    background: linear-gradient(180deg, var(--sky-top) 0%, var(--sky-mid) 62%, var(--sky-bot) 100%);
    border-bottom: 3px solid #162a3a;
    overflow: hidden;
  }
  .sky-clouds { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
  .sky-skyline { position: absolute; left: 0; right: 0; bottom: 0; height: 78px; pointer-events: none; opacity: 0.92; }
  .sky-inner { position: relative; z-index: 2; max-width: 1120px; margin: 0 auto; padding: 18px 20px 0 20px; }
  .sky-top-row { display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; padding-bottom: 18px; }
  .brand-cluster { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }

  h1.habbo-wordmark {
    margin: 0;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    user-select: none;
    font-size: 34px;
    font-weight: 700;
    letter-spacing: 0.04em;
    line-height: 1;
  }
  .wordmark-main {
    color: #ffffff;
    text-shadow:
      2px 0 0 #111c26, -2px 0 0 #111c26, 0 2px 0 #111c26, 0 -2px 0 #111c26,
      0 4px 0 rgba(17, 28, 38, 0.45);
  }
  .wordmark-tag {
    display: inline-block;
    background: linear-gradient(180deg, #ffe266 0%, #f5b800 100%);
    color: #1c242b;
    border: 2px solid #111c26;
    border-radius: 5px;
    padding: 3px 8px;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.04em;
    box-shadow: inset 0 2px 0 rgba(255,255,255,0.6), 0 2px 0 #111c26;
  }
  .online-speech-bubble {
    position: relative;
    background: #ffffff;
    color: #1c3144;
    border: 2px solid #111c26;
    border-radius: 7px;
    padding: 7px 13px;
    font-size: 13px;
    font-weight: 500;
    box-shadow: 0 3px 0 rgba(17, 28, 38, 0.28);
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .online-speech-bubble::before {
    content: "";
    position: absolute;
    left: -9px; top: 50%; transform: translateY(-50%);
    border-top: 6px solid transparent; border-bottom: 6px solid transparent; border-right: 9px solid #111c26;
  }
  .online-speech-bubble::after {
    content: "";
    position: absolute;
    left: -6px; top: 50%; transform: translateY(-50%);
    border-top: 4px solid transparent; border-bottom: 4px solid transparent; border-right: 7px solid #ffffff;
  }
  .online-dot {
    width: 9px; height: 9px; border-radius: 50%;
    background: #00b85c; border: 1px solid #0b4a24;
    display: inline-block; flex-shrink: 0;
  }
  .offline-dot {
    width: 9px; height: 9px; border-radius: 50%;
    background: #94a3b8; border: 1px solid #475569;
    display: inline-block; flex-shrink: 0;
  }

  .header-right { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
  .header-search {
    display: flex; align-items: center; background: #ffffff;
    border: 2px solid #111c26; border-radius: 6px; overflow: hidden;
    box-shadow: 0 3px 0 rgba(14, 30, 43, 0.26);
  }
  .header-search input {
    border: none; margin: 0; padding: 7px 10px; width: 150px;
    font-size: 12.5px; box-shadow: none; background: transparent;
  }
  .header-search button {
    border: none; border-left: 2px solid #111c26;
    background: linear-gradient(180deg, #ffe266 0%, #f5b800 100%);
    color: #1c242b; font-family: 'Ubuntu', 'Trebuchet MS', sans-serif;
    font-weight: 700; font-size: 12px; padding: 7px 11px; cursor: pointer;
  }
  .header-search button:hover { filter: brightness(1.05); }

  /* Chunky Habbo Buttons */
  .hbtn {
    display: inline-flex; align-items: center; justify-content: center; gap: 6px;
    font-family: 'Ubuntu', 'Trebuchet MS', sans-serif; font-weight: 700; font-size: 13px;
    border: 2px solid #0e1e2b; border-radius: 6px; padding: 8px 14px; cursor: pointer;
    box-shadow: inset 0 2px 0 rgba(255,255,255,0.45), 0 3px 0 rgba(14, 30, 43, 0.35);
    transition: transform 0.08s ease, filter 0.12s ease;
    text-shadow: 0 1px 0 rgba(0,0,0,0.3); text-decoration: none;
  }
  .hbtn:hover { filter: brightness(1.06); text-decoration: none; }
  .hbtn:active { transform: translateY(2px); box-shadow: inset 0 2px 0 rgba(255,255,255,0.35), 0 1px 0 rgba(14, 30, 43, 0.35); }
  .hbtn-sm { padding: 5px 10px; font-size: 11.5px; }
  .hbtn-green { background: linear-gradient(180deg, var(--habbo-green-top) 0%, #009848 50%, var(--habbo-green-bot) 100%); color: #ffffff; box-shadow: inset 0 2px 0 rgba(255,255,255,0.45), 0 3px 0 #0b4a24; }
  .hbtn-blue { background: linear-gradient(180deg, var(--habbo-blue-top) 0%, #2568a2 50%, var(--habbo-blue-bot) 100%); color: #ffffff; }
  .hbtn-orange { background: linear-gradient(180deg, var(--habbo-orange-top) 0%, #e07c13 50%, var(--habbo-orange-bot) 100%); color: #ffffff; }
  .hbtn-red { background: linear-gradient(180deg, var(--habbo-red-top) 0%, #c43030 50%, var(--habbo-red-bot) 100%); color: #ffffff; }
  .hbtn-light { background: linear-gradient(180deg, #ffffff 0%, #e4ecf3 100%); color: #1c3144; text-shadow: none; }

  /* Tab Strip */
  nav.habbo-tabs { display: flex; align-items: flex-end; gap: 6px; padding-top: 4px; overflow-x: auto; scrollbar-width: none; }
  nav.habbo-tabs::-webkit-scrollbar { display: none; }
  .habbo-nav-tab {
    font-family: 'Ubuntu', 'Trebuchet MS', sans-serif; font-size: 13px; font-weight: 700; color: #1c3144;
    background: linear-gradient(180deg, #dceaf5 0%, #bfd6ea 100%);
    border: 2px solid #162a3a; border-bottom: none; border-radius: 7px 7px 0 0;
    padding: 9px 15px 11px; cursor: pointer;
    box-shadow: inset 0 2px 0 rgba(255,255,255,0.65); margin-bottom: -3px; white-space: nowrap;
  }
  .habbo-nav-tab:hover { background: linear-gradient(180deg, #eef7fd 0%, #d4e7f7 100%); }
  .habbo-nav-tab.active { background: #ffffff; color: #102130; padding-bottom: 12px; position: relative; z-index: 3; }

  /* Live Hotel Ticker */
  .ticker-band { background: #172a3a; border-bottom: 2px solid #0e1923; color: #dcebf7; }
  .ticker-inner { max-width: 1120px; margin: 0 auto; padding: 7px 20px; display: flex; align-items: center; gap: 9px; flex-wrap: wrap; font-size: 12px; }
  .ticker-chip {
    display: inline-flex; align-items: center; gap: 5px;
    background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(164, 208, 244, 0.25);
    border-radius: 4px; padding: 2px 8px; color: #f1f7fc; white-space: nowrap;
  }
  .ticker-chip b { color: #ffe266; }

  /* Main Layout */
  main.wrap { max-width: 1120px; width: 100%; margin: 0 auto; padding: 18px 20px 44px; flex: 1; }
  .hero { display: grid; grid-template-columns: 1.42fr 1fr; gap: 18px; margin-bottom: 18px; align-items: stretch; }
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-bottom: 18px; }
  .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
  .grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }

  /* Habbo Box Cards */
  .habbo-box {
    background: #ffffff; border: 2px solid #1c3144; border-radius: 6px;
    box-shadow: 0 3px 0 rgba(28, 49, 68, 0.18); overflow: hidden;
  }
  .habbo-box-head {
    position: relative; padding: 9px 14px; color: #ffffff; font-weight: 700; font-size: 14px;
    border-bottom: 2px solid #1c3144; display: flex; align-items: center; justify-content: space-between; gap: 10px;
    text-shadow: 0 1px 1px rgba(0, 0, 0, 0.35); overflow: hidden;
  }
  .habbo-box-head::before { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 50%; background: rgba(255, 255, 255, 0.18); pointer-events: none; }
  .habbo-box-head > * { position: relative; z-index: 1; }
  .head-blue { background: linear-gradient(180deg, var(--habbo-blue-top) 0%, var(--habbo-blue-bot) 100%); }
  .head-orange { background: linear-gradient(180deg, var(--habbo-orange-top) 0%, var(--habbo-orange-bot) 100%); }
  .head-green { background: linear-gradient(180deg, var(--habbo-green-top) 0%, var(--habbo-green-bot) 100%); }
  .head-red { background: linear-gradient(180deg, var(--habbo-red-top) 0%, var(--habbo-red-bot) 100%); }
  .head-slate { background: linear-gradient(180deg, var(--habbo-slate-top) 0%, var(--habbo-slate-bot) 100%); }
  .habbo-box-body { padding: 15px 16px; }

  .habbo-pill {
    display: inline-block; background: #eef6fd; color: #205d94; border: 1px solid #9dc3e2;
    border-radius: 4px; padding: 2px 7px; font-size: 11px; font-weight: 700; white-space: nowrap;
  }
  .pill-gold { background: #fef3c7; border-color: #f59e0b; color: #92400e; }
  .pill-green { background: #dcfce7; border-color: #16a34a; color: #166534; }
  .pill-red { background: #fee2e2; border-color: #ef4444; color: #991b1b; }

  /* Promo Carousel */
  .promo-stage {
    position: relative; border: 2px solid #162a3a; border-radius: 6px; overflow: hidden; min-height: 214px;
    display: flex; align-items: stretch; justify-content: space-between; color: #ffffff;
    background: linear-gradient(135deg, #2f78b7 0%, #162e45 100%);
    box-shadow: inset 0 2px 0 rgba(255,255,255,0.25);
  }
  .promo-content { position: relative; z-index: 2; padding: 18px 20px; flex: 1; display: flex; flex-direction: column; justify-content: space-between; gap: 10px; }
  .promo-content h2 { margin: 0; font-size: 22px; line-height: 1.22; text-shadow: 0 2px 0 rgba(10, 22, 34, 0.55); }
  .promo-content p { margin: 0; font-size: 13px; line-height: 1.48; color: rgba(255, 255, 255, 0.92); max-width: 440px; }
  .promo-art { width: 192px; flex-shrink: 0; display: flex; align-items: flex-end; justify-content: center; padding: 12px 12px 0 0; background: radial-gradient(circle at 60% 45%, rgba(255,255,255,0.18), transparent 72%); }
  .promo-switcher { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-top: 10px; }
  .promo-thumb {
    text-align: left; background: #f2f7fb; border: 1.5px solid #aac6dc; border-radius: 5px;
    padding: 6px 8px; font-family: 'Ubuntu', 'Trebuchet MS', sans-serif; font-size: 11px; font-weight: 700;
    color: #29455d; cursor: pointer; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .promo-thumb.active { background: #1c5a8e; color: #ffffff; border-color: #102638; }

  .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-top: 12px; }
  .stat-box { background: #f3f8fc; border: 2px solid #c9dce9; border-radius: 6px; padding: 9px 10px; }
  .stat-box .lbl { font-size: 10.5px; color: var(--muted); font-weight: 700; text-transform: uppercase; }
  .stat-box .val { font-size: 17px; font-weight: 700; color: #1c5a8e; margin-top: 2px; }

  /* Forms & Avatar Stage */
  .tabs { display: flex; gap: 6px; margin-bottom: 12px; }
  .tab {
    flex: 1; padding: 7px 10px; border-radius: 5px; border: 2px solid #b5c6d4;
    background: #eff4f8; color: #425a6e; cursor: pointer; font-family: 'Ubuntu', 'Trebuchet MS', sans-serif;
    font-weight: 700; font-size: 12.5px;
  }
  .tab.active { background: #2c78b8; border-color: #1c3144; color: #ffffff; box-shadow: inset 0 2px 0 rgba(255,255,255,0.3); }
  input, textarea, select {
    width: 100%; background: #ffffff; color: #1c3144; border: 2px solid #a9bccb; border-radius: 5px;
    padding: 8px 10px; font-family: 'Ubuntu', 'Trebuchet MS', sans-serif; font-size: 13px;
    margin-bottom: 9px; outline: none; box-shadow: inset 0 2px 0 #edf2f7;
  }
  input:focus, textarea:focus, select:focus { border-color: #2c78b8; }

  .look-presets { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-bottom: 9px; }
  .look-btn {
    border: 2px solid #aac6dc; background: #f4f9fd; border-radius: 5px; padding: 4px;
    cursor: pointer; display: flex; align-items: center; justify-content: center;
  }
  .look-btn.active { border-color: #007b3a; background: #e6faee; }
  .look-btn img { width: 42px; height: 42px; image-rendering: pixelated; }

  .citizen-stage {
    position: relative; background-color: #d6ecfc;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='16' viewBox='0 0 32 16'%3E%3Cpath d='M16 0L32 8L16 16L0 8Z' fill='%23c6e4fa' stroke='%23add4f2' stroke-width='1'/%3E%3C/svg%3E");
    border: 2px solid #8cb6d6; border-radius: 6px; padding: 12px; margin-bottom: 10px;
    display: flex; align-items: center; gap: 12px;
  }
  .avatar-frame {
    width: 68px; height: 86px; flex-shrink: 0; border-radius: 6px;
    background: linear-gradient(180deg, #ffffff 0%, #d8ecfa 100%);
    border: 2px solid #1c3144; display: flex; align-items: center; justify-content: center; overflow: hidden;
    box-shadow: inset 0 2px 0 rgba(255,255,255,0.8), 0 3px 0 rgba(28,49,68,0.22);
  }
  .avatar-frame img { max-width: 100%; max-height: 100%; image-rendering: pixelated; }
  .avatar-mini {
    width: 34px; height: 34px; border-radius: 5px; border: 1.5px solid #1c3144;
    background: #eef6fd; object-fit: cover; image-rendering: pixelated; flex-shrink: 0;
  }
  .motto-bubble {
    background: #ffffff; border: 2px solid #1c3144; border-radius: 6px; padding: 4px 9px;
    font-size: 12px; color: #2b4156; margin-top: 4px; display: inline-block;
    box-shadow: 0 2px 0 rgba(28,49,68,0.14); cursor: pointer;
  }
  .perks-strip { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-top: 10px; }
  .perk-mini { background: #f3f8fc; border: 1.5px solid #c9dce9; border-radius: 5px; padding: 6px 7px; text-align: center; font-size: 11px; font-weight: 700; color: #1f5c94; }

  /* Lists, Grids & Polaroid Photos */
  .row-item {
    display: flex; justify-content: space-between; align-items: center; gap: 10px;
    padding: 8px 6px; border-bottom: 1px solid #e1ebf3; font-size: 13px;
  }
  .row-item:nth-child(even) { background: #f8fbfd; }
  .row-item:last-child { border-bottom: none; }
  .clickable-name {
    cursor: pointer; color: #1c3144; font-weight: 700; background: none; border: none; padding: 0;
    font-family: inherit; font-size: inherit; text-align: left;
  }
  .clickable-name:hover { color: #1f5c94; text-decoration: underline; }
  .muted { color: var(--muted); font-size: 12px; }
  .gold { color: #c77b00; font-weight: 700; }
  .green { color: #058a46; font-weight: 700; }

  .entity-card {
    background: #f8fbfe; border: 2px solid #9cbcd6; border-radius: 6px; padding: 11px 12px;
    display: flex; flex-direction: column; gap: 7px;
  }
  .entity-card:hover { border-color: #2c78b8; }

  .furni-icon-box {
    width: 56px; height: 56px; border-radius: 6px; border: 2px solid #1c3144;
    background: radial-gradient(circle at 50% 45%, #f4f9fd 0%, #d8e8f5 100%);
    display: flex; align-items: center; justify-content: center; flex-shrink: 0; overflow: hidden;
  }
  .furni-icon-box img { max-width: 44px; max-height: 44px; image-rendering: pixelated; }

  .polaroid {
    background: #ffffff; border: 2px solid #1c3144; border-radius: 6px; padding: 8px 8px 10px;
    box-shadow: 0 3px 0 rgba(28, 49, 68, 0.16);
  }
  .polaroid img { width: 100%; height: 150px; object-fit: cover; border: 1px solid #cbd5e1; border-radius: 4px; display: block; }

  .guide-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 12px; }
  .guide-tile { background: #f4f9fd; border: 1.5px solid #b8d2e8; border-radius: 5px; padding: 8px 10px; font-size: 11.5px; line-height: 1.4; }
  .guide-tile b { color: #164873; display: block; margin-bottom: 2px; }

  .badge-chip {
    display: inline-flex; align-items: center; gap: 5px; background: #fffbeb;
    border: 1.5px solid #d97706; color: #92400e; border-radius: 5px;
    padding: 4px 8px; font-size: 11.5px; font-weight: 700;
  }
  .badge-chip img { width: 22px; height: 22px; image-rendering: pixelated; }

  .subtabs { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 14px; }

  /* Toast Banner */
  .toast {
    display: none; align-items: center; justify-content: space-between; gap: 12px;
    padding: 10px 14px; border-radius: 6px; background: #fff7dc; border: 2px solid #d48900;
    color: #6b4300; font-weight: 700; margin-bottom: 14px; font-size: 13px;
    box-shadow: 0 3px 0 rgba(28, 49, 68, 0.14);
  }
  .toast.toast-ok { background: #dcfce7; border-color: #15803d; color: #14532d; }
  .toast.toast-err { background: #fee2e2; border-color: #b91c1c; color: #7f1d1d; }
  .toast.toast-warn { background: #fff7dc; border-color: #d48900; color: #6b4300; }
  .toast-close { background: transparent; border: 1.5px solid currentColor; border-radius: 4px; color: inherit; font-weight: 700; font-size: 12px; line-height: 1; padding: 2px 7px; cursor: pointer; }

  /* Modals */
  .modal-backdrop { display: none; position: fixed; inset: 0; z-index: 100; background: rgba(13, 25, 38, 0.68); padding: 20px; align-items: center; justify-content: center; }
  .modal-backdrop.open { display: flex; }
  .modal-dialog { width: 100%; max-width: 640px; max-height: 88vh; display: flex; flex-direction: column; background: #ffffff; border: 2px solid #162a3a; border-radius: 7px; box-shadow: 0 12px 32px rgba(8, 17, 26, 0.45); overflow: hidden; }
  .modal-body { padding: 16px; overflow-y: auto; }

  footer.site-foot { background: #182b3b; border-top: 3px solid #10202e; color: #adc5d8; font-size: 12px; padding: 16px 20px; }
  .foot-inner { max-width: 1120px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }

  @media (max-width: 960px) {
    .grid-3, .grid-4 { grid-template-columns: 1fr 1fr; }
    .stats-grid { grid-template-columns: repeat(2, 1fr); }
    .promo-switcher { grid-template-columns: 1fr 1fr; }
  }
  @media (max-width: 820px) {
    .hero, .grid-2, .grid-3, .grid-4 { grid-template-columns: 1fr; }
    .promo-art { display: none; }
    h1.habbo-wordmark { font-size: 27px; }
    .header-search input { width: 120px; }
  }
</style>
</head>
<body>

<header class="habbo-sky">
  <svg class="sky-clouds" viewBox="0 0 1200 170" preserveAspectRatio="none">
    <g fill="#ffffff" fill-opacity="0.88">
      <rect x="70" y="24" width="64" height="14" rx="2" /><rect x="86" y="14" width="32" height="12" rx="2" />
      <rect x="420" y="18" width="84" height="14" rx="2" /><rect x="440" y="8" width="44" height="12" rx="2" />
      <rect x="790" y="28" width="76" height="14" rx="2" /><rect x="808" y="17" width="38" height="13" rx="2" />
      <rect x="1030" y="14" width="58" height="12" rx="2" /><rect x="1044" y="6" width="30" height="10" rx="2" />
    </g>
  </svg>
  <svg class="sky-skyline" viewBox="0 0 1200 78" preserveAspectRatio="none">
    <g fill="#256798" fill-opacity="0.45">
      <rect x="30" y="22" width="46" height="56" /><rect x="84" y="34" width="38" height="44" />
      <rect x="130" y="12" width="56" height="66" /><rect x="210" y="38" width="48" height="40" />
      <rect x="650" y="26" width="54" height="52" /><rect x="714" y="10" width="64" height="68" />
      <rect x="786" y="32" width="42" height="46" /><rect x="920" y="18" width="58" height="60" />
      <rect x="988" y="34" width="50" height="44" /><rect x="1050" y="20" width="66" height="58" />
    </g>
    <g fill="#ffffff" fill-opacity="0.28">
      <rect x="142" y="20" width="8" height="8" /><rect x="158" y="20" width="8" height="8" />
      <rect x="142" y="34" width="8" height="8" /><rect x="158" y="34" width="8" height="8" />
      <rect x="726" y="18" width="10" height="8" /><rect x="744" y="18" width="10" height="8" />
      <rect x="726" y="32" width="10" height="8" /><rect x="744" y="32" width="10" height="8" />
    </g>
  </svg>

  <div class="sky-inner">
    <div class="sky-top-row">
      <div class="brand-cluster">
        <h1 class="habbo-wordmark">
          <span class="wordmark-main">${safeName}</span>
          <span class="wordmark-tag">${safeTag}</span>
        </h1>
        <div class="online-speech-bubble">
          <span class="online-dot"></span>
          <span><b id="stat-online">0</b> Habbos in the hotel!</span>
        </div>
      </div>

      <div class="header-right">
        <form class="header-search" onsubmit="event.preventDefault(); searchHabboFromHeader();">
          <input id="header-search-input" type="text" placeholder="Search Habbo..." maxlength="24" aria-label="Search Habbo username" />
          <button type="submit" id="header-search-btn">Find</button>
        </form>
        <button class="hbtn hbtn-green" id="btn-play-top" style="display:none;padding:9px 18px;font-size:13.5px;" onclick="launchClient()">ENTER HOTEL &#9654;</button>
        <button class="hbtn hbtn-red" id="btn-logout" style="display:none;" onclick="doLogout()">Sign Out</button>
      </div>
    </div>

    <nav class="habbo-tabs" aria-label="Hotel Navigation">
      <button class="habbo-nav-tab active" id="nav-tab-home" onclick="showTab('home')">Home</button>
      <button class="habbo-nav-tab" id="nav-tab-community" onclick="showTab('community')">Community</button>
      <button class="habbo-nav-tab" id="nav-tab-rares" onclick="showTab('rares')">Rare Values</button>
      <button class="habbo-nav-tab" id="nav-tab-highscores" onclick="showTab('highscores')">Highscores</button>
      <button class="habbo-nav-tab" id="nav-tab-events" onclick="showTab('events')">Events &amp; Rules</button>
      <button class="habbo-nav-tab" id="btn-account-tab" style="display:none;" onclick="showTab('account')">Account</button>
      <button class="habbo-nav-tab" id="btn-staff-tab" style="display:none;" onclick="showTab('staff')">Staff HK</button>
    </nav>
  </div>
</header>

<div class="ticker-band">
  <div class="ticker-inner" id="hotel-ticker">
    <span class="ticker-chip">Loading ${safeName} live hotel ticker...</span>
  </div>
</div>

<main class="wrap">
  <div id="toast" class="toast" role="status" aria-live="polite">
    <span id="toast-msg"></span>
    <button type="button" id="toast-close" class="toast-close" onclick="hideToast()" aria-label="Dismiss">&times;</button>
  </div>

  <!-- TAB 1: HOME -->
  <section id="view-home">
    <div class="hero">
      <div class="habbo-box">
        <div class="habbo-box-head head-blue">
          <span>${safeName} Spotlight &amp; Hotel Pulse</span>
          <span id="promo-counter" class="habbo-pill" style="background:rgba(255,255,255,0.2);color:#fff;border-color:rgba(255,255,255,0.4);">1 / 1</span>
        </div>
        <div class="habbo-box-body">
          <div class="promo-stage" id="promo-stage">
            <div class="promo-content">
              <div>
                <span class="habbo-pill pill-gold" id="promo-tag">HOTEL NEWS</span>
                <h2 id="promo-title" style="margin-top:8px;">Welcome to ${safeName} Hotel!</h2>
                <p id="promo-desc" style="margin-top:6px;">${safeDesc}. Build custom rooms, collect rare furni, earn achievement badges, and hang out with friends.</p>
              </div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <button class="hbtn hbtn-light hbtn-sm" onclick="openCurrentNewsModal()">Read Full Article</button>
                <button class="hbtn hbtn-blue hbtn-sm" onclick="stepPromo(-1)" aria-label="Previous article">&lsaquo; Prev</button>
                <button class="hbtn hbtn-blue hbtn-sm" onclick="stepPromo(1)" aria-label="Next article">Next &rsaquo;</button>
              </div>
            </div>
            <div class="promo-art" id="promo-art"></div>
          </div>

          <div class="promo-switcher" id="promo-switcher"></div>

          <div class="stats-grid">
            <div class="stat-box"><div class="lbl">Habbos</div><div class="val" id="stat-users">0</div></div>
            <div class="stat-box"><div class="lbl">Rooms</div><div class="val" id="stat-rooms">0</div></div>
            <div class="stat-box"><div class="lbl">Rare Values</div><div class="val" id="stat-rares">0</div></div>
            <div class="stat-box"><div class="lbl">Photos</div><div class="val green" id="stat-photos">0</div></div>
          </div>
        </div>
      </div>

      <div class="habbo-box">
        <div class="habbo-box-head head-blue">
          <span>Habbo Passport &amp; Check-In</span>
          <span style="font-size:11px;opacity:0.9;">NITRO CLIENT</span>
        </div>
        <div class="habbo-box-body">
          <div id="logged-out-box">
            <div class="tabs">
              <button class="tab active" id="auth-tab-login" onclick="switchAuth('login')">Sign In</button>
              <button class="tab" id="auth-tab-reg" onclick="switchAuth('register')">Register Free</button>
            </div>
            <input id="auth-user" placeholder="Habbo Name (3-24 chars)" onkeydown="if(event.key==='Enter') submitAuth();" />
            <input id="auth-pass" type="password" placeholder="Password (8+ characters)" onkeydown="if(event.key==='Enter') submitAuth();" />
            <div id="auth-reg-extras" style="display:none;">
              <input id="auth-mail" type="email" placeholder="Email (optional)" />
              <select id="auth-gender" onchange="renderLookPresets()" aria-label="Gender">
                <option value="M">Boy Look</option>
                <option value="F">Girl Look</option>
              </select>
              <div class="muted" style="font-weight:700;margin-bottom:4px;">Pick Starter Look:</div>
              <div class="look-presets" id="look-presets"></div>
            </div>
            <button class="hbtn hbtn-green" style="width:100%;padding:11px;font-size:14px;" id="auth-submit" onclick="submitAuth()">Sign In &amp; Play</button>
            <div class="perks-strip">
              <div class="perk-mini">Free Credits</div>
              <div class="perk-mini">Rare Drops</div>
              <div class="perk-mini">Daily Rewards</div>
            </div>
          </div>

          <div id="logged-in-box" style="display:none;">
            <div class="citizen-stage">
              <div class="avatar-frame" id="me-avatar-box"></div>
              <div style="min-width:0;flex:1;">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  <span style="font-size:18px;font-weight:700;color:#102130;" id="me-name">Habbo</span>
                  <span class="habbo-pill pill-gold" id="me-rank-pill">Rank 1</span>
                </div>
                <button type="button" class="motto-bubble" id="me-motto" onclick="showTab('account')" title="Edit motto in Account">Welcome to Habbo!</button>
                <div class="muted" style="margin-top:6px;" id="me-achv-line">0 Achievement Score &middot; 0 Respects</div>
              </div>
            </div>

            <div class="perks-strip" style="margin-top:4px;">
              <div class="perk-mini">Credits<br><b style="color:#c77b00;font-size:13px;" id="me-credits">0</b></div>
              <div class="perk-mini">Duckets<br><b style="color:#7c3aed;font-size:13px;" id="me-duckets">0</b></div>
              <div class="perk-mini">Diamonds<br><b style="color:#0284c7;font-size:13px;" id="me-diamonds">0</b></div>
            </div>

            <button class="hbtn hbtn-orange" style="width:100%;margin-top:9px;" id="btn-daily-claim" onclick="claimDailyReward()">Claim Daily Reward</button>
            <div style="display:flex;gap:8px;margin-top:8px;">
              <button class="hbtn hbtn-green" style="flex:1;padding:11px;font-size:14px;" onclick="launchClient()">ENTER HOTEL &#9654;</button>
              <button class="hbtn hbtn-light" onclick="showTab('account')">Account</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="grid-2">
      <div class="habbo-box">
        <div class="habbo-box-head head-green">
          <span>Staff Picks &amp; Popular Rooms</span>
          <span style="font-size:11px;opacity:0.9;">Live Navigator</span>
        </div>
        <div class="habbo-box-body">
          <div id="home-rooms"><div class="muted">Loading rooms...</div></div>
        </div>
      </div>

      <div class="habbo-box">
        <div class="habbo-box-head head-blue">
          <span>Who's Online &amp; Retro Tips</span>
          <button class="hbtn hbtn-light hbtn-sm" onclick="showTab('community')">Community</button>
        </div>
        <div class="habbo-box-body">
          <div id="home-online"><div class="muted">Loading online Habbos...</div></div>
          <div class="guide-grid">
            <div class="guide-tile"><b>1. Trade Safely</b>Always verify Credits and Furni inside the secure Trading Box before confirming.</div>
            <div class="guide-tile"><b>2. Build &amp; Decorate</b>Pick a room floorplan, stack furni, and enter your build in Room of the Week.</div>
            <div class="guide-tile"><b>3. Daily Streaks</b>Claim Credits &amp; Duckets every day — reach Day 7 for bonus Diamonds!</div>
            <div class="guide-tile"><b>4. Earn Respects</b>Respect friends daily and unlock classic Achievement badges in-game.</div>
          </div>
        </div>
      </div>
    </div>

    <div class="grid-2">
      <div class="habbo-box">
        <div class="habbo-box-head head-orange">
          <span>Trending Rare Values</span>
          <button class="hbtn hbtn-light hbtn-sm" onclick="showTab('rares')">Full Value Guide</button>
        </div>
        <div class="habbo-box-body">
          <div id="home-rares"><div class="muted">Loading rare values...</div></div>
        </div>
      </div>

      <div class="habbo-box">
        <div class="habbo-box-head head-blue">
          <span>Hotel News Archive</span>
          <span style="font-size:11px;opacity:0.9;">Click to read &amp; comment</span>
        </div>
        <div class="habbo-box-body">
          <div id="news-list"><div class="muted">Loading news...</div></div>
        </div>
      </div>
    </div>
  </section>

  <!-- TAB 2: COMMUNITY -->
  <section id="view-community" style="display:none;">
    <div class="habbo-box" style="margin-bottom:18px;">
      <div class="habbo-box-head head-blue">
        <span>Habbo Finder &amp; Community Hub</span>
      </div>
      <div class="habbo-box-body">
        <form style="display:flex;gap:8px;max-width:460px;" onsubmit="event.preventDefault(); searchHabboFromCommunity();">
          <input id="community-search" placeholder="Enter exact Habbo name..." style="margin:0;" maxlength="24" />
          <button class="hbtn hbtn-green" type="submit">View Habbo Home</button>
        </form>
      </div>
    </div>

    <div class="grid-2">
      <div class="habbo-box">
        <div class="habbo-box-head head-green"><span>Online Habbos Now</span></div>
        <div class="habbo-box-body"><div id="community-online"><div class="muted">Loading...</div></div></div>
      </div>

      <div class="habbo-box">
        <div class="habbo-box-head head-red"><span>Hotel Staff Team</span></div>
        <div class="habbo-box-body"><div id="community-staff"><div class="muted">Loading staff...</div></div></div>
      </div>
    </div>

    <div class="grid-2">
      <div class="habbo-box">
        <div class="habbo-box-head head-orange"><span>Popular Hotel Groups &amp; Guilds</span></div>
        <div class="habbo-box-body"><div id="community-groups"><div class="muted">Loading groups...</div></div></div>
      </div>

      <div class="habbo-box">
        <div class="habbo-box-head head-blue"><span>Newest Registered Habbos</span></div>
        <div class="habbo-box-body"><div id="community-recent"><div class="muted">Loading...</div></div></div>
      </div>
    </div>

    <div class="habbo-box">
      <div class="habbo-box-head head-slate"><span>In-Game Camera Photos</span></div>
      <div class="habbo-box-body">
        <div class="grid-4" id="community-photos"><div class="muted">Loading camera photos...</div></div>
      </div>
    </div>
  </section>

  <!-- TAB 3: RARE VALUES & VOUCHERS -->
  <section id="view-rares" style="display:none;">
    <div class="habbo-box" style="margin-bottom:18px;">
      <div class="habbo-box-head head-green">
        <span>Redeem Voucher Code</span>
        <span style="font-size:11px;opacity:0.9;">Try WELCOME2026</span>
      </div>
      <div class="habbo-box-body">
        <form style="display:flex;gap:8px;max-width:520px;flex-wrap:wrap;" onsubmit="event.preventDefault(); redeemVoucherFromRares();">
          <input id="rare-voucher-code" placeholder="Enter voucher code..." style="flex:1;margin:0;text-transform:uppercase;" maxlength="40" />
          <button class="hbtn hbtn-green" type="submit">Redeem Code</button>
        </form>
      </div>
    </div>

    <div class="habbo-box">
      <div class="habbo-box-head head-orange">
        <span>Official Rare Values Guide</span>
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
          <button class="hbtn hbtn-light hbtn-sm" id="rf-All" onclick="setRareFilter('All')">All</button>
          <button class="hbtn hbtn-blue hbtn-sm" id="rf-Super Rares" onclick="setRareFilter('Super Rares')">Super Rares</button>
          <button class="hbtn hbtn-blue hbtn-sm" id="rf-Rares" onclick="setRareFilter('Rares')">Rares</button>
          <button class="hbtn hbtn-blue hbtn-sm" id="rf-LTDs" onclick="setRareFilter('LTDs')">LTDs</button>
          <button class="hbtn hbtn-blue hbtn-sm" id="rf-Furni" onclick="setRareFilter('Furni')">Furni</button>
          <input id="rare-search" placeholder="Search rare..." style="width:155px;margin:0;padding:4px 8px;font-size:12px;" oninput="renderRaresTab()" />
        </div>
      </div>
      <div class="habbo-box-body">
        <div class="grid-3" id="rares-grid"><div class="muted">Loading rare values...</div></div>
      </div>
    </div>
  </section>

  <!-- TAB 4: HIGHSCORES -->
  <section id="view-highscores" style="display:none;">
    <div class="grid-3" style="margin-bottom:18px;">
      <div class="habbo-box">
        <div class="habbo-box-head head-orange"><span>Richest Credits</span></div>
        <div class="habbo-box-body"><div id="lb-credits"></div></div>
      </div>
      <div class="habbo-box">
        <div class="habbo-box-head head-blue"><span>Most Duckets</span></div>
        <div class="habbo-box-body"><div id="lb-duckets"></div></div>
      </div>
      <div class="habbo-box">
        <div class="habbo-box-head head-green"><span>Most Diamonds</span></div>
        <div class="habbo-box-body"><div id="lb-diamonds"></div></div>
      </div>
    </div>

    <div class="grid-3" style="margin-bottom:18px;">
      <div class="habbo-box">
        <div class="habbo-box-head head-red"><span>Most Respected</span></div>
        <div class="habbo-box-body"><div id="lb-respects"></div></div>
      </div>
      <div class="habbo-box">
        <div class="habbo-box-head head-blue"><span>Achievement Score</span></div>
        <div class="habbo-box-body"><div id="lb-achievements"></div></div>
      </div>
      <div class="habbo-box">
        <div class="habbo-box-head head-slate"><span>Most Active Online</span></div>
        <div class="habbo-box-body"><div id="lb-onlinetime"></div></div>
      </div>
    </div>

    <div class="habbo-box">
      <div class="habbo-box-head head-green"><span>Top Rated Hotel Rooms</span></div>
      <div class="habbo-box-body"><div class="grid-2" id="lb-rooms"></div></div>
    </div>
  </section>

  <!-- TAB 5: EVENTS & THE HABBO WAY -->
  <section id="view-events" style="display:none;">
    <div class="habbo-box" style="margin-bottom:18px;">
      <div class="habbo-box-head head-orange">
        <span>Upcoming Hotel Events &amp; Games</span>
        <span style="font-size:11px;opacity:0.9;">Hosted by Staff</span>
      </div>
      <div class="habbo-box-body">
        <div class="grid-2" id="events-grid"><div class="muted">Loading events...</div></div>
      </div>
    </div>

    <div class="habbo-box">
      <div class="habbo-box-head head-blue">
        <span>The Habbo Way — Hotel Rules &amp; Safety</span>
      </div>
      <div class="habbo-box-body">
        <div class="grid-3">
          <div class="entity-card"><b>Protect Your Account</b>Never share your password, email, or SSO ticket with anyone — staff will never ask for them.</div>
          <div class="entity-card"><b>No Scamming or Fraud</b>Trust-trades and betting scams are bannable. Always use the official in-game trade window.</div>
          <div class="entity-card"><b>Respect Every Habbo</b>Keep hotel chat welcoming. Harassment, hate speech, and doxxing result in instant bans.</div>
          <div class="entity-card"><b>No Scripting or Exploits</b>Report bugs to Staff instead of abusing them. Third-party packet tools are prohibited.</div>
          <div class="entity-card"><b>Keep Rooms Friendly</b>Follow room ratings and keep public lounges fun and fair for all guests.</div>
          <div class="entity-card"><b>Play Fair in Events</b>Follow event host instructions and don't block teleporters or freeze lines during games.</div>
        </div>
      </div>
    </div>
  </section>

  <!-- TAB 6: ACCOUNT -->
  <section id="view-account" style="display:none;">
    <div class="grid-2">
      <div class="habbo-box">
        <div class="habbo-box-head head-blue"><span>My Habbo Card</span></div>
        <div class="habbo-box-body" id="acct-summary"><div class="muted">Sign in to view your account.</div></div>
      </div>

      <div class="habbo-box">
        <div class="habbo-box-head head-green"><span>Account Settings, Voucher &amp; SSO</span></div>
        <div class="habbo-box-body">
          <label class="muted" style="font-weight:700;" for="acct-motto">Motto</label>
          <input id="acct-motto" maxlength="127" placeholder="Your Habbo motto..." />
          <label class="muted" style="font-weight:700;" for="acct-mail">Email</label>
          <input id="acct-mail" type="email" maxlength="120" placeholder="Email address..." />
          <label class="muted" style="font-weight:700;" for="acct-gender">Gender</label>
          <select id="acct-gender">
            <option value="M">Male (M)</option>
            <option value="F">Female (F)</option>
          </select>
          <label class="muted" style="font-weight:700;" for="acct-cur-pass">Current Password (only needed to change password)</label>
          <input id="acct-cur-pass" type="password" placeholder="Current password..." />
          <label class="muted" style="font-weight:700;" for="acct-new-pass">New Password (optional, 8+ chars)</label>
          <input id="acct-new-pass" type="password" placeholder="Leave blank to keep current password..." />
          <button class="hbtn hbtn-green" style="width:100%;" onclick="saveAccountSettings()">Save Account Settings</button>

          <div style="margin-top:12px;padding-top:10px;border-top:1px solid #d9e6f0;">
            <div style="font-weight:700;font-size:12.5px;margin-bottom:6px;">Redeem Voucher Code</div>
            <div style="display:flex;gap:6px;">
              <input id="acct-voucher-code" placeholder="WELCOME2026" style="flex:1;margin:0;text-transform:uppercase;" />
              <button class="hbtn hbtn-blue hbtn-sm" onclick="redeemVoucherFromAccount()">Redeem</button>
            </div>
          </div>

          <div style="margin-top:12px;padding-top:10px;border-top:1px solid #d9e6f0;">
            <div style="font-weight:700;font-size:12.5px;margin-bottom:6px;">Nitro Client SSO Ticket</div>
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
              <code id="acct-sso-text" style="flex:1;background:#f3f8fc;border:1.5px solid #bdd3e6;border-radius:4px;padding:6px 8px;font-size:11.5px;word-break:break-all;">Hidden</code>
              <button class="hbtn hbtn-light hbtn-sm" id="acct-sso-toggle" onclick="toggleSsoReveal()">Reveal</button>
              <button class="hbtn hbtn-orange hbtn-sm" onclick="rotateSsoTicket()">Rotate SSO</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="grid-4">
      <div class="habbo-box">
        <div class="habbo-box-head head-orange"><span>My Badges</span></div>
        <div class="habbo-box-body" id="acct-badges"></div>
      </div>
      <div class="habbo-box">
        <div class="habbo-box-head head-blue"><span>My Friends</span></div>
        <div class="habbo-box-body" id="acct-friends"></div>
      </div>
      <div class="habbo-box">
        <div class="habbo-box-head head-green"><span>My Rooms</span></div>
        <div class="habbo-box-body" id="acct-rooms"></div>
      </div>
      <div class="habbo-box">
        <div class="habbo-box-head head-slate"><span>My Groups</span></div>
        <div class="habbo-box-body" id="acct-groups"></div>
      </div>
    </div>
  </section>

  <!-- TAB 7: STAFF HOUSEKEEPING -->
  <section id="view-staff" style="display:none;">
    <div class="stats-grid" style="margin-top:0;margin-bottom:14px;">
      <div class="stat-box"><div class="lbl">Recent Users</div><div class="val" id="hk-stat-users">0</div></div>
      <div class="stat-box"><div class="lbl">Online Now</div><div class="val green" id="hk-stat-online">0</div></div>
      <div class="stat-box"><div class="lbl">Rooms</div><div class="val" id="hk-stat-rooms">0</div></div>
      <div class="stat-box"><div class="lbl">Camera Photos</div><div class="val" id="hk-stat-photos">0</div></div>
    </div>

    <div class="habbo-box">
      <div class="habbo-box-head head-red">
        <span>Staff Housekeeping (Arcturus + RCON)</span>
        <button class="hbtn hbtn-light hbtn-sm" onclick="loadHousekeeping()">Refresh Data</button>
      </div>
      <div class="habbo-box-body">
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px;">
          <input id="hk-alert-msg" placeholder="Send RCON Hotel Alert to all connected players..." style="flex:1;margin:0;" maxlength="500" />
          <button class="hbtn hbtn-orange" onclick="hkSendAlert()">Send Hotel Alert</button>
          <button class="hbtn hbtn-green" onclick="hkUpdateCatalog()">Reload Catalog (RCON)</button>
        </div>

        <div class="subtabs">
          <button class="hbtn hbtn-sm hbtn-blue" id="hk-st-news" onclick="showHkSubtab('news')">News &amp; Events</button>
          <button class="hbtn hbtn-sm hbtn-light" id="hk-st-mod" onclick="showHkSubtab('mod')">Moderation</button>
          <button class="hbtn hbtn-sm hbtn-light" id="hk-st-users" onclick="showHkSubtab('users')">Users &amp; Badges</button>
          <button class="hbtn hbtn-sm hbtn-light" id="hk-st-rares" onclick="showHkSubtab('rares')">Rares &amp; Vouchers</button>
        </div>

        <div id="hk-pane-news">
          <div class="grid-2" style="margin-bottom:0;">
            <div class="entity-card">
              <b>Publish News Article</b>
              <input id="hk-news-title" placeholder="Headline..." />
              <input id="hk-news-summary" placeholder="Short summary..." />
              <textarea id="hk-news-story" rows="3" placeholder="Full article text..."></textarea>
              <select id="hk-news-color">
                <option value="#2f78b7">Classic Habbo Blue (#2f78b7)</option>
                <option value="#d97706">Rare Gold (#d97706)</option>
                <option value="#008c45">Emerald Event Green (#008c45)</option>
                <option value="#b91c1c">Urgent Alert Red (#b91c1c)</option>
              </select>
              <button class="hbtn hbtn-blue" onclick="hkPostNews()">Publish News</button>
              <div id="hk-news-list" style="max-height:170px;overflow-y:auto;"></div>
            </div>

            <div class="entity-card">
              <b>Add Hotel Event</b>
              <input id="hk-evt-title" placeholder="Event title (e.g. Falling Furni)..." />
              <input id="hk-evt-room" placeholder="Room name..." />
              <input id="hk-evt-time" placeholder="Time (e.g. Daily 20:00 UTC)..." />
              <input id="hk-evt-prize" placeholder="Prize (e.g. 250 Credits + Badge)..." />
              <input id="hk-evt-badge" placeholder="Badge code (optional)..." />
              <textarea id="hk-evt-desc" rows="2" placeholder="Event description..."></textarea>
              <button class="hbtn hbtn-green" onclick="hkCreateEvent()">Add Event</button>
              <div id="hk-events-list" style="max-height:140px;overflow-y:auto;"></div>
            </div>
          </div>
        </div>

        <div id="hk-pane-mod" style="display:none;">
          <div class="grid-2" style="margin-bottom:12px;">
            <div class="entity-card">
              <b>Ban User</b>
              <input id="hk-ban-user" placeholder="Exact Habbo username..." />
              <input id="hk-ban-reason" placeholder="Ban reason..." />
              <select id="hk-ban-hours">
                <option value="0">Permanent Ban</option>
                <option value="24">24 Hours</option>
                <option value="168">7 Days</option>
              </select>
              <button class="hbtn hbtn-red" onclick="hkBan()">Ban Habbo</button>
            </div>
            <div class="entity-card">
              <b>Active Bans</b>
              <div id="hk-bans-list" style="max-height:200px;overflow-y:auto;"></div>
            </div>
          </div>
          <div class="entity-card">
            <b>Staff Audit Log</b>
            <div id="hk-audit-list" style="max-height:220px;overflow-y:auto;"></div>
          </div>
        </div>

        <div id="hk-pane-users" style="display:none;">
          <div class="grid-2" style="margin-bottom:0;">
            <div class="entity-card">
              <b>Users Directory</b>
              <input id="hk-user-search" placeholder="Filter users..." oninput="renderHkUsers()" />
              <div id="hk-users-list" style="max-height:360px;overflow-y:auto;"></div>
            </div>
            <div class="entity-card">
              <b>Edit User &amp; Currencies</b>
              <input id="hk-edit-id" type="number" placeholder="User ID" readonly />
              <input id="hk-edit-username" placeholder="Username" readonly />
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                <input id="hk-edit-credits" type="number" placeholder="Credits" />
                <input id="hk-edit-duckets" type="number" placeholder="Duckets" />
                <input id="hk-edit-diamonds" type="number" placeholder="Diamonds" />
                <input id="hk-edit-rank" type="number" min="1" max="20" placeholder="Rank" />
              </div>
              <input id="hk-edit-motto" placeholder="Motto..." />
              <button class="hbtn hbtn-green" onclick="hkSaveUser()">Save User</button>

              <b style="margin-top:8px;">Give Badge</b>
              <div style="display:flex;gap:6px;">
                <input id="hk-badge-uid" type="number" placeholder="User ID" style="width:95px;margin:0;" />
                <input id="hk-badge-code" placeholder="ADM" style="flex:1;margin:0;" />
                <button class="hbtn hbtn-blue" onclick="hkGiveBadge()">Give</button>
              </div>
            </div>
          </div>
        </div>

        <div id="hk-pane-rares" style="display:none;">
          <div class="grid-2" style="margin-bottom:0;">
            <div class="entity-card">
              <b>Add Rare Value</b>
              <input id="hk-rare-name" placeholder="Rare Name (e.g. Purple Dragon Lamp)" />
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                <select id="hk-rare-cat">
                  <option value="Super Rares">Super Rares</option>
                  <option value="Rares">Rares</option>
                  <option value="LTDs">LTDs</option>
                  <option value="Clothing">Clothing</option>
                  <option value="Furni">Furni</option>
                </select>
                <select id="hk-rare-trend">
                  <option value="up">Trend: Rising</option>
                  <option value="stable">Trend: Stable</option>
                  <option value="down">Trend: Dropping</option>
                </select>
                <input id="hk-rare-credits" type="number" placeholder="Credits value" />
                <input id="hk-rare-diamonds" type="number" placeholder="Diamonds value" />
                <input id="hk-rare-item" placeholder="item_name (e.g. throne)" />
                <input id="hk-rare-circ" type="number" placeholder="Circulation count" />
              </div>
              <button class="hbtn hbtn-orange" onclick="hkCreateRare()">Save Rare Value</button>
              <div id="hk-rares-list" style="max-height:170px;overflow-y:auto;"></div>
            </div>

            <div class="entity-card">
              <b>Create Voucher Code</b>
              <input id="hk-v-code" placeholder="Code (e.g. WEEKEND500)" style="text-transform:uppercase;" />
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                <input id="hk-v-credits" type="number" placeholder="Credits" value="250" />
                <input id="hk-v-duckets" type="number" placeholder="Duckets" value="100" />
                <input id="hk-v-diamonds" type="number" placeholder="Diamonds" value="5" />
                <input id="hk-v-max" type="number" placeholder="Max uses" value="100" />
              </div>
              <input id="hk-v-badge" placeholder="Bonus badge code (optional)" />
              <button class="hbtn hbtn-green" onclick="hkCreateVoucher()">Create Voucher</button>
              <div id="hk-vouchers-list" style="max-height:170px;overflow-y:auto;"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</main>

<!-- Modal: News + Comments -->
<div class="modal-backdrop" id="modal-news" onclick="if(event.target===this) closeModals();">
  <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="modal-news-title">
    <div class="habbo-box-head head-orange">
      <span id="modal-news-title">Hotel News</span>
      <button type="button" class="hbtn hbtn-light hbtn-sm" onclick="closeModals()">Close &times;</button>
    </div>
    <div class="modal-body" id="modal-news-body"></div>
  </div>
</div>

<!-- Modal: Habbo Home Profile -->
<div class="modal-backdrop" id="modal-profile" onclick="if(event.target===this) closeModals();">
  <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="modal-profile-title">
    <div class="habbo-box-head head-blue">
      <span id="modal-profile-title">Habbo Home</span>
      <button type="button" class="hbtn hbtn-light hbtn-sm" onclick="closeModals()">Close &times;</button>
    </div>
    <div class="modal-body" id="modal-profile-body"></div>
  </div>
</div>

<footer class="site-foot">
  <div class="foot-inner">
    <span><b>${safeName} Hotel</b> &middot; Classic Habbo Retro CMS for Arcturus Morningstar</span>
    <div style="display:flex;gap:14px;flex-wrap:wrap;">
      <a href="#" style="color:#ffe266;" onclick="event.preventDefault();showTab('community');">Community</a>
      <a href="#" style="color:#ffe266;" onclick="event.preventDefault();showTab('rares');">Rare Values</a>
      <a href="#" style="color:#ffe266;" onclick="event.preventDefault();showTab('highscores');">Highscores</a>
      <a href="#" style="color:#ffe266;" onclick="event.preventDefault();showTab('events');">The Habbo Way</a>
    </div>
  </div>
</footer>

<script>
const BOOT_CFG = ${clientBootCfg};
const STARTER_LOOKS = {
  M: [
    'hr-115-42.hd-195-19.ch-3030-82.lg-275-1408.fa-1201.ca-1804-64',
    'hr-100-61.hd-180-1.ch-215-66.lg-270-82.sh-305-62',
    'hr-828-45.hd-185-2.ch-3111-110.lg-280-64.sh-290-92',
    'hr-155-34.hd-190-7.ch-255-73.lg-285-82.wa-2001-62'
  ],
  F: [
    'hr-515-33.hd-600-1.ch-635-70.lg-716-66.sh-730-62',
    'hr-545-45.hd-620-2.ch-665-92.lg-700-82.sh-725-64',
    'hr-890-37.hd-605-10.ch-685-73.lg-710-1408.ha-1002-73',
    'hr-595-40.hd-610-3.ch-640-75.lg-715-62.fa-1204-62'
  ]
};
const DEFAULT_AVATAR_SVG = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="80" viewBox="0 0 64 80">' +
  '<rect width="64" height="80" fill="#e6f2fb"/>' +
  '<rect x="20" y="14" width="24" height="22" rx="4" fill="#f7c89c" stroke="#1c3144" stroke-width="2"/>' +
  '<rect x="20" y="10" width="24" height="9" rx="2" fill="#5c3a21" stroke="#1c3144" stroke-width="2"/>' +
  '<rect x="25" y="23" width="4" height="4" fill="#1c3144"/><rect x="35" y="23" width="4" height="4" fill="#1c3144"/>' +
  '<rect x="18" y="38" width="28" height="24" rx="4" fill="#2c78b8" stroke="#1c3144" stroke-width="2"/>' +
  '<rect x="20" y="62" width="10" height="12" fill="#32465a" stroke="#1c3144" stroke-width="2"/>' +
  '<rect x="34" y="62" width="10" height="12" fill="#32465a" stroke="#1c3144" stroke-width="2"/>' +
  '</svg>'
);
const DEFAULT_RARE_SVG = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">' +
  '<rect width="48" height="48" fill="#e8f3fb"/>' +
  '<path d="M12 14h24l6 10-18 16L6 24z" fill="#38bdf8" stroke="#1c3144" stroke-width="2.5"/>' +
  '<path d="M12 14l12 10 12-10M24 24v16" stroke="#1c3144" stroke-width="2" fill="none"/>' +
  '</svg>'
);
const DEFAULT_BADGE_SVG = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">' +
  '<polygon points="12,2 15,8 22,9 17,14 18,21 12,18 6,21 7,14 2,9 9,8" fill="#fbbf24" stroke="#78350f" stroke-width="1.8"/>' +
  '</svg>'
);

let bootstrapData = null;
let communityData = null;
let raresList = [];
let eventsList = [];
let highscoresData = null;
let hkData = null;
let currentUser = null;
let selectedLook = STARTER_LOOKS.M[0];
let authMode = 'login';
let activeTab = 'home';
let rareFilter = 'All';
let promoIndex = 0;
let currentNewsId = 0;
let toastTimer = null;
let ssoRevealed = false;

function esc(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function avatarUrl(look, extra) {
  const base = (bootstrapData && bootstrapData.hotel && bootstrapData.hotel.avatarImagerUrl) || BOOT_CFG.avatarImagerUrl;
  return base + '?figure=' + encodeURIComponent(String(look || STARTER_LOOKS.M[0])) + '&' + (extra || 'size=l&direction=3&head_direction=3&gesture=sml');
}

function badgeUrl(code) {
  const base = (bootstrapData && bootstrapData.hotel && bootstrapData.hotel.badgeImageUrl) || BOOT_CFG.badgeImageUrl;
  return base + '/' + encodeURIComponent(String(code || '')) + '.gif';
}

function furniIconUrl(itemName, customImg) {
  if (customImg) return customImg;
  if (!itemName) return DEFAULT_RARE_SVG;
  const base = (bootstrapData && bootstrapData.hotel && bootstrapData.hotel.furniIconUrl) || BOOT_CFG.furniIconUrl;
  return base + '/' + encodeURIComponent(String(itemName)) + '_icon.png';
}

function imgFallback(el) {
  if (el.dataset.fb) return;
  el.dataset.fb = '1';
  el.src = DEFAULT_AVATAR_SVG;
}

function rareFallback(el) {
  if (el.dataset.fb) return;
  el.dataset.fb = '1';
  el.src = DEFAULT_RARE_SVG;
}

function badgeFallback(el) {
  if (el.dataset.fb) return;
  el.dataset.fb = '1';
  el.src = DEFAULT_BADGE_SVG;
}

function formatHours(secs) {
  const s = Math.max(0, Number(secs || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h + 'h ' + m + 'm';
}

function profileButton(username) {
  const safe = esc(username);
  return '<button type="button" class="clickable-name" onclick="openProfileModal(this.dataset.user)" data-user="' + safe + '">' + safe + '</button>';
}

function hideToast() {
  if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; }
  document.getElementById('toast').style.display = 'none';
}

function toast(msg, level) {
  if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; }
  const el = document.getElementById('toast');
  el.className = 'toast ' + (level === 'ok' ? 'toast-ok' : level === 'err' ? 'toast-err' : 'toast-warn');
  document.getElementById('toast-msg').textContent = msg;
  el.style.display = 'flex';
  if (level !== 'err') {
    toastTimer = setTimeout(() => { el.style.display = 'none'; toastTimer = null; }, 6000);
  }
}

function closeModals() {
  document.getElementById('modal-news').classList.remove('open');
  document.getElementById('modal-profile').classList.remove('open');
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModals();
});

function renderLookPresets() {
  const gender = document.getElementById('auth-gender').value === 'F' ? 'F' : 'M';
  const list = STARTER_LOOKS[gender];
  if (list.indexOf(selectedLook) === -1) selectedLook = list[0];
  document.getElementById('look-presets').innerHTML = list.map((fig, idx) =>
    '<button type="button" class="look-btn' + (fig === selectedLook ? ' active' : '') + '" onclick="pickStarterLook(' + idx + ')" title="Select look">' +
      '<img src="' + avatarUrl(fig, 'headonly=1&size=s&direction=3&head_direction=3') + '" alt="Look ' + (idx + 1) + '" onerror="imgFallback(this)" />' +
    '</button>'
  ).join('');
}

function pickStarterLook(idx) {
  const gender = document.getElementById('auth-gender').value === 'F' ? 'F' : 'M';
  selectedLook = STARTER_LOOKS[gender][idx] || STARTER_LOOKS[gender][0];
  renderLookPresets();
}

function renderPromoArt(color, title) {
  const t = String(title || '').toLowerCase();
  if (t.indexOf('rare') !== -1 || t.indexOf('voucher') !== -1 || color === '#d97706') {
    return '<svg width="168" height="132" viewBox="0 0 168 132">' +
      '<rect x="34" y="28" width="100" height="84" rx="8" fill="#b91c1c" stroke="#111c26" stroke-width="3"/>' +
      '<rect x="44" y="40" width="80" height="44" rx="4" fill="#ef4444" stroke="#7f1d1d" stroke-width="2"/>' +
      '<rect x="26" y="72" width="116" height="44" rx="6" fill="#fbbf24" stroke="#111c26" stroke-width="3"/>' +
      '<polygon points="84,12 90,22 102,22 93,29 96,40 84,33 72,40 75,29 66,22 78,22" fill="#fde047" stroke="#111c26" stroke-width="2"/>' +
      '</svg>';
  }
  if (t.indexOf('event') !== -1 || t.indexOf('fridge') !== -1 || color === '#008c45') {
    return '<svg width="168" height="132" viewBox="0 0 168 132">' +
      '<rect x="46" y="18" width="76" height="104" rx="6" fill="#e2ecf5" stroke="#111c26" stroke-width="3"/>' +
      '<line x1="46" y1="62" x2="122" y2="62" stroke="#111c26" stroke-width="3"/>' +
      '<rect x="108" y="34" width="6" height="18" rx="2" fill="#64748b"/>' +
      '<rect x="108" y="74" width="6" height="24" rx="2" fill="#64748b"/>' +
      '<circle cx="42" cy="96" r="14" fill="#fbbf24" stroke="#111c26" stroke-width="3"/>' +
      '</svg>';
  }
  return '<svg width="168" height="132" viewBox="0 0 168 132">' +
    '<rect x="20" y="34" width="38" height="90" fill="#1e3a5f" stroke="#0f172a" stroke-width="2"/>' +
    '<rect x="64" y="18" width="44" height="106" fill="#2563eb" stroke="#0f172a" stroke-width="2"/>' +
    '<rect x="114" y="46" width="36" height="78" fill="#0284c7" stroke="#0f172a" stroke-width="2"/>' +
    '<rect x="74" y="30" width="8" height="10" fill="#fef08a"/><rect x="90" y="30" width="8" height="10" fill="#fef08a"/>' +
    '<rect x="74" y="48" width="8" height="10" fill="#fef08a"/><rect x="90" y="48" width="8" height="10" fill="#fef08a"/>' +
    '</svg>';
}

function renderPromoCarousel() {
  const list = (bootstrapData && bootstrapData.news) || [];
  const stage = document.getElementById('promo-stage');
  const switcher = document.getElementById('promo-switcher');
  const counter = document.getElementById('promo-counter');
  if (list.length === 0) {
    counter.textContent = '1 / 1';
    document.getElementById('promo-art').innerHTML = renderPromoArt('#2f78b7', 'Habbo');
    switcher.innerHTML = '';
    return;
  }
  if (promoIndex >= list.length) promoIndex = 0;
  if (promoIndex < 0) promoIndex = list.length - 1;
  const item = list[promoIndex];
  const color = /^#[0-9a-fA-F]{6}$/.test(String(item.banner_color || '')) ? item.banner_color : '#2f78b7';
  stage.style.background = 'linear-gradient(135deg, ' + color + ' 0%, #162e45 100%)';
  document.getElementById('promo-title').textContent = item.title || 'Hotel News';
  document.getElementById('promo-desc').textContent = item.short_story || item.full_story || '';
  document.getElementById('promo-tag').textContent = 'BY ' + String(item.author || 'STAFF').toUpperCase();
  document.getElementById('promo-art').innerHTML = renderPromoArt(color, item.title);
  counter.textContent = (promoIndex + 1) + ' / ' + list.length;

  switcher.innerHTML = list.slice(0, 4).map((n, i) =>
    '<button type="button" class="promo-thumb' + (i === promoIndex ? ' active' : '') + '" onclick="selectPromo(' + i + ')">' + esc(n.title) + '</button>'
  ).join('');
}

function selectPromo(i) { promoIndex = i; renderPromoCarousel(); }
function stepPromo(delta) {
  const list = (bootstrapData && bootstrapData.news) || [];
  if (list.length <= 1) return;
  promoIndex = (promoIndex + delta + list.length) % list.length;
  renderPromoCarousel();
}
function openCurrentNewsModal() {
  const list = (bootstrapData && bootstrapData.news) || [];
  if (list.length > 0) void openNewsModal(promoIndex);
}

async function openNewsModal(idx) {
  const list = (bootstrapData && bootstrapData.news) || [];
  const item = list[idx];
  if (!item) return;
  currentNewsId = Number(item.id);
  document.getElementById('modal-news-title').textContent = item.title || 'Hotel News';
  const dateStr = item.created_at ? new Date(item.created_at).toLocaleDateString() : 'Recent';
  document.getElementById('modal-news-body').innerHTML =
    '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">' +
      '<span class="habbo-pill">' + esc(item.author || 'Staff') + '</span>' +
      '<span class="muted">' + esc(dateStr) + '</span>' +
    '</div>' +
    (item.short_story ? '<p style="font-weight:700;margin-top:0;color:#174269;">' + esc(item.short_story) + '</p>' : '') +
    '<p style="line-height:1.6;white-space:pre-line;">' + esc(item.full_story || item.short_story || '') + '</p>' +
    '<hr style="border:none;border-top:1px solid #dce6f0;margin:14px 0;" />' +
    '<b>Article Comments</b>' +
    (currentUser ?
      '<form style="display:flex;gap:8px;margin:8px 0;" onsubmit="event.preventDefault(); postNewsComment();">' +
        '<input id="news-comment-input" placeholder="Leave a friendly comment..." style="margin:0;flex:1;" maxlength="300" />' +
        '<button class="hbtn hbtn-blue hbtn-sm" type="submit">Post</button>' +
      '</form>' :
      '<div class="muted" style="margin:6px 0;">Sign in to comment on hotel news.</div>') +
    '<div id="news-comments-list" style="margin-top:8px;"><div class="muted">Loading comments...</div></div>';
  document.getElementById('modal-news').classList.add('open');
  await loadNewsComments(currentNewsId);
}

async function loadNewsComments(newsId) {
  const res = await fetch('/api/news/comments?newsId=' + newsId);
  if (!res.ok) return;
  const data = await res.json();
  document.getElementById('news-comments-list').innerHTML = (data.comments || []).map(c =>
    '<div class="row-item"><div style="display:flex;align-items:center;gap:8px;">' +
      '<img class="avatar-mini" src="' + avatarUrl(c.look, 'headonly=1&size=s') + '" alt="" onerror="imgFallback(this)" />' +
      '<div>' + profileButton(c.username) + '<div>' + esc(c.comment) + '</div></div>' +
    '</div><span class="muted">' + (c.created_at ? esc(new Date(c.created_at).toLocaleDateString()) : '') + '</span></div>'
  ).join('') || '<div class="muted">No comments yet — be the first to reply!</div>';
}

async function postNewsComment() {
  const input = document.getElementById('news-comment-input');
  if (!input) return;
  const comment = input.value.trim();
  if (!comment) return;
  const res = await fetch('/api/news/comment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ newsId: currentNewsId, comment })
  });
  const d = await res.json().catch(() => ({}));
  if (!res.ok) { toast(d.error || 'Could not post comment.', 'err'); return; }
  input.value = '';
  await Promise.all([loadNewsComments(currentNewsId), loadBootstrap()]);
}

function renderHotelTicker() {
  const d = bootstrapData || {};
  const st = d.stats || {};
  const parts = [
    '<span class="ticker-chip">Online: <b>' + Number(d.onlineCount || 0) + '</b></span>',
    '<span class="ticker-chip">Registered Habbos: <b>' + Number(st.totalUsers || 0).toLocaleString() + '</b></span>',
    '<span class="ticker-chip">Rooms: <b>' + Number(st.totalRooms || 0).toLocaleString() + '</b></span>',
  ];
  const rares = d.trendingRares || [];
  for (let i = 0; i < Math.min(3, rares.length); i++) {
    const r = rares[i];
    parts.push('<span class="ticker-chip">' + esc(r.name) + ': <b>' + Number(r.credits_value || 0).toLocaleString() + 'c</b></span>');
  }
  const ev = (d.upcomingEvents || [])[0];
  if (ev) {
    parts.push('<span class="ticker-chip">Next Event: <b>' + esc(ev.title) + '</b> (' + esc(ev.starts_at) + ')</span>');
  }
  document.getElementById('hotel-ticker').innerHTML = parts.join('');
}

function renderHome() {
  const d = bootstrapData || {};
  const st = d.stats || {};
  document.getElementById('stat-online').textContent = d.onlineCount || 0;
  document.getElementById('stat-users').textContent = Number(st.totalUsers || 0).toLocaleString();
  document.getElementById('stat-rooms').textContent = Number(st.totalRooms || 0).toLocaleString();
  document.getElementById('stat-rares').textContent = Number(st.totalRares || 0).toLocaleString();
  document.getElementById('stat-photos').textContent = Number(st.totalPhotos || 0).toLocaleString();

  renderPromoCarousel();
  renderHotelTicker();

  document.getElementById('home-rooms').innerHTML = (d.popularRooms || []).slice(0, 6).map(r =>
    '<div class="row-item">' +
      '<div style="min-width:0;">' +
        '<b>' + esc(r.name) + '</b> ' + (r.isStaffPicked ? '<span class="habbo-pill pill-gold">Staff Pick</span>' : '') +
        '<div class="muted">by ' + profileButton(r.owner_name) + ' &middot; Score: ' + Number(r.score || 0) + '</div>' +
      '</div>' +
      '<span class="habbo-pill ' + (Number(r.users || 0) > 0 ? 'pill-green' : '') + '">' + Number(r.users || 0) + ' / ' + Number(r.users_max || 25) + '</span>' +
    '</div>'
  ).join('') || '<div class="muted">No rooms created yet.</div>';

  const online = d.onlineUsers || [];
  let onlineHtml = online.slice(0, 5).map(u =>
    '<div class="row-item"><div style="display:flex;align-items:center;gap:8px;">' +
      '<img class="avatar-mini" src="' + avatarUrl(u.look, 'headonly=1&size=s') + '" alt="" onerror="imgFallback(this)" />' +
      '<div>' + profileButton(u.username) + '<div class="muted">' + esc(u.motto || 'Exploring hotel') + '</div></div>' +
    '</div><span class="habbo-pill pill-green">Online</span></div>'
  ).join('');
  if (!onlineHtml) {
    onlineHtml = '<div class="muted" style="margin-bottom:6px;">No Habbos inside client rooms right now — click Enter Hotel to check in!</div>' +
      (d.staff || []).slice(0, 3).map(s =>
        '<div class="row-item"><span><span class="' + (s.online ? 'online-dot' : 'offline-dot') + '"></span> ' +
        profileButton(s.username) + '</span><span class="habbo-pill pill-gold">' + esc(s.rank_name) + '</span></div>'
      ).join('');
  }
  document.getElementById('home-online').innerHTML = onlineHtml;

  document.getElementById('home-rares').innerHTML = (d.trendingRares || []).slice(0, 5).map(r =>
    '<div class="row-item">' +
      '<div style="display:flex;align-items:center;gap:10px;">' +
        '<div class="furni-icon-box" style="width:42px;height:42px;"><img src="' + esc(furniIconUrl(r.item_name, r.image_url)) + '" alt="" onerror="rareFallback(this)" /></div>' +
        '<div><b>' + esc(r.name) + '</b><div class="muted">' + esc(r.category) + ' &middot; ' +
          (r.trend === 'up' ? '<span class="green">&#9650; Rising</span>' : r.trend === 'down' ? '<span style="color:#b91c1c;font-weight:700;">&#9660; Dropping</span>' : '&#8212; Stable') +
        '</div></div>' +
      '</div>' +
      '<span class="gold">' + Number(r.credits_value || 0).toLocaleString() + 'c' +
        (Number(r.diamonds_value || 0) > 0 ? ' + ' + Number(r.diamonds_value) + 'd' : '') + '</span>' +
    '</div>'
  ).join('') || '<div class="muted">No rare values tracked yet.</div>';

  document.getElementById('news-list').innerHTML = (d.news || []).slice(0, 6).map((n, i) =>
    '<div class="row-item" style="cursor:pointer;" onclick="openNewsModal(' + i + ')">' +
      '<div style="min-width:0;"><b>' + esc(n.title) + '</b><div class="muted">' + esc(n.short_story || '') + '</div></div>' +
      '<span class="habbo-pill">' + Number(n.comment_count || 0) + ' replies</span>' +
    '</div>'
  ).join('') || '<div class="muted">No news published yet.</div>';
}

async function loadBootstrap() {
  const res = await fetch('/api/bootstrap');
  if (!res.ok) return;
  const data = await res.json();
  bootstrapData = data;
  currentUser = data.user;

  const minRank = (data.hotel && data.hotel.minStaffRank) || BOOT_CFG.minStaffRank || 5;
  const isStaff = currentUser && Number(currentUser.rank || 1) >= minRank;
  document.getElementById('logged-out-box').style.display = currentUser ? 'none' : 'block';
  document.getElementById('logged-in-box').style.display = currentUser ? 'block' : 'none';
  document.getElementById('btn-play-top').style.display = currentUser ? 'inline-flex' : 'none';
  document.getElementById('btn-logout').style.display = currentUser ? 'inline-flex' : 'none';
  document.getElementById('btn-account-tab').style.display = currentUser ? 'inline-block' : 'none';
  document.getElementById('btn-staff-tab').style.display = isStaff ? 'inline-block' : 'none';

  if (currentUser) {
    const s = currentUser.settings || {};
    const dc = currentUser.dailyClaim || {};
    document.getElementById('me-name').textContent = currentUser.username;
    document.getElementById('me-rank-pill').textContent = isStaff ? ('Staff Rank ' + currentUser.rank) : ('Member Rank ' + currentUser.rank);
    document.getElementById('me-motto').textContent = currentUser.motto || 'Welcome to Habbo!';
    document.getElementById('me-achv-line').textContent = Number(s.achievementScore || 0).toLocaleString() + ' Score · ' + Number(s.respectsReceived || 0) + ' Respects';
    document.getElementById('me-credits').textContent = Number(currentUser.credits || 0).toLocaleString();
    document.getElementById('me-duckets').textContent = Number(currentUser.duckets || 0).toLocaleString();
    document.getElementById('me-diamonds').textContent = Number(currentUser.diamonds || 0).toLocaleString();
    document.getElementById('me-avatar-box').innerHTML =
      '<img src="' + avatarUrl(currentUser.look, 'size=l&direction=3&head_direction=3&gesture=sml') + '" alt="" onerror="imgFallback(this)" />';

    const btnDaily = document.getElementById('btn-daily-claim');
    if (dc.canClaimToday) {
      btnDaily.disabled = false;
      btnDaily.textContent = 'Claim Daily Reward (Day ' + ((Number(dc.streak || 0) % 7) + 1) + '/7)';
    } else {
      btnDaily.disabled = true;
      btnDaily.textContent = 'Daily Reward Claimed (Streak ' + Number(dc.streak || 1) + '/7)';
    }
  }

  renderHome();
  if (activeTab === 'account') renderAccountTab();
}

function switchAuth(mode) {
  authMode = mode;
  document.getElementById('auth-tab-login').classList.toggle('active', mode === 'login');
  document.getElementById('auth-tab-reg').classList.toggle('active', mode === 'register');
  document.getElementById('auth-reg-extras').style.display = mode === 'register' ? 'block' : 'none';
  document.getElementById('auth-submit').textContent = mode === 'login' ? 'Sign In & Play' : 'Create Habbo & Play';
  if (mode === 'register') renderLookPresets();
}

async function submitAuth() {
  const username = document.getElementById('auth-user').value.trim();
  const password = document.getElementById('auth-pass').value;
  const mail = document.getElementById('auth-mail').value.trim();
  const gender = document.getElementById('auth-gender').value === 'F' ? 'F' : 'M';
  const endpoint = authMode === 'login' ? '/api/login' : '/api/register';
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password, mail, gender, look: selectedLook })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { toast(data.error || 'Authentication failed.', 'err'); return; }
  toast(authMode === 'login' ? 'Welcome back! Click ENTER HOTEL to jump in.' : 'Account created cleanly!', 'ok');
  await loadBootstrap();
}

async function doLogout() {
  await fetch('/api/logout', { method: 'POST' });
  currentUser = null;
  ssoRevealed = false;
  await loadBootstrap();
  if (activeTab === 'account' || activeTab === 'staff') void showTab('home');
  toast('Signed out.', 'warn');
}

function launchClient() {
  if (!currentUser || !currentUser.sso) return;
  const baseUrl = (bootstrapData && bootstrapData.hotel && bootstrapData.hotel.clientUrl) || BOOT_CFG.clientUrl;
  const win = window.open(baseUrl + '/?sso=' + encodeURIComponent(currentUser.sso), '_blank', 'noopener,noreferrer');
  if (win) win.opener = null;
}

async function claimDailyReward() {
  const res = await fetch('/api/daily-claim', { method: 'POST' });
  const d = await res.json().catch(() => ({}));
  if (!res.ok) { toast(d.error || 'Could not claim daily reward.', 'err'); return; }
  toast(
    'Claimed Day ' + d.streak + '/7! +' + d.credits + ' Credits, +' + d.duckets + ' Duckets' +
    (d.diamonds > 0 ? ', +' + d.diamonds + ' Diamonds!' : '!'),
    'ok'
  );
  await loadBootstrap();
}

async function redeemVoucher(code) {
  const res = await fetch('/api/voucher/redeem', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code })
  });
  const d = await res.json().catch(() => ({}));
  if (!res.ok) { toast(d.error || 'Voucher redemption failed.', 'err'); return false; }
  const r = d.reward || {};
  toast(
    'Redeemed ' + r.code + '! +' + (r.credits || 0) + 'c, +' + (r.duckets || 0) + 'px' +
    (r.diamonds ? ', +' + r.diamonds + 'd' : '') + (r.badgeCode ? ' + Badge ' + r.badgeCode : ''),
    'ok'
  );
  await loadBootstrap();
  return true;
}

async function redeemVoucherFromRares() {
  const el = document.getElementById('rare-voucher-code');
  if (await redeemVoucher(el.value)) el.value = '';
}
async function redeemVoucherFromAccount() {
  const el = document.getElementById('acct-voucher-code');
  if (await redeemVoucher(el.value)) el.value = '';
}

async function showTab(name) {
  activeTab = name;
  ['home', 'community', 'rares', 'highscores', 'events', 'account', 'staff'].forEach(t => {
    const el = document.getElementById('view-' + t);
    if (el) el.style.display = t === name ? 'block' : 'none';
  });
  const tabMap = {
    home: 'nav-tab-home',
    community: 'nav-tab-community',
    rares: 'nav-tab-rares',
    highscores: 'nav-tab-highscores',
    events: 'nav-tab-events',
    account: 'btn-account-tab',
    staff: 'btn-staff-tab',
  };
  Object.keys(tabMap).forEach(k => {
    const el = document.getElementById(tabMap[k]);
    if (el) el.classList.toggle('active', k === name);
  });

  if (name === 'community') void loadCommunityTab();
  if (name === 'rares') void loadRaresTab();
  if (name === 'highscores') void loadHighscoresTab();
  if (name === 'events') void loadEventsTab();
  if (name === 'account') renderAccountTab();
  if (name === 'staff') void loadHousekeeping();
}

async function loadCommunityTab() {
  const res = await fetch('/api/community');
  if (!res.ok) return;
  communityData = await res.json();

  document.getElementById('community-online').innerHTML = (communityData.onlineUsers || []).map(u =>
    '<div class="row-item"><div style="display:flex;align-items:center;gap:8px;">' +
      '<img class="avatar-mini" src="' + avatarUrl(u.look, 'headonly=1&size=s') + '" alt="" onerror="imgFallback(this)" />' +
      '<div>' + profileButton(u.username) + '<div class="muted">' + esc(u.motto || '') + '</div></div>' +
    '</div><span class="habbo-pill pill-green">Online</span></div>'
  ).join('') || '<div class="muted">No Habbos currently online.</div>';

  document.getElementById('community-staff').innerHTML = (communityData.staff || []).map(s =>
    '<div class="row-item"><div style="display:flex;align-items:center;gap:8px;">' +
      '<img class="avatar-mini" src="' + avatarUrl(s.look, 'headonly=1&size=s') + '" alt="" onerror="imgFallback(this)" />' +
      '<div>' + profileButton(s.username) + ' <span class="' + (s.online ? 'online-dot' : 'offline-dot') + '"></span>' +
        '<div class="muted">' + esc(s.motto || 'Hotel Staff') + '</div></div>' +
    '</div><span class="habbo-pill pill-gold">' + esc(s.rank_name) + '</span></div>'
  ).join('') || '<div class="muted">No staff members found.</div>';

  document.getElementById('community-groups').innerHTML = (communityData.groups || []).map(g =>
    '<div class="row-item"><div><b>' + esc(g.name) + '</b><div class="muted">' + esc(g.description || 'Hotel Group') + ' &middot; Owner: ' + profileButton(g.owner_name) + '</div></div>' +
    '<span class="habbo-pill">' + Number(g.member_count || 0) + ' members</span></div>'
  ).join('') || '<div class="muted">No groups formed yet.</div>';

  document.getElementById('community-recent').innerHTML = (communityData.recentHabbos || []).map(u =>
    '<div class="row-item"><div style="display:flex;align-items:center;gap:8px;">' +
      '<img class="avatar-mini" src="' + avatarUrl(u.look, 'headonly=1&size=s') + '" alt="" onerror="imgFallback(this)" />' +
      '<div>' + profileButton(u.username) + ' <span class="' + (u.online ? 'online-dot' : 'offline-dot') + '"></span>' +
        '<div class="muted">' + esc(u.motto || '') + '</div></div>' +
    '</div><span class="muted">' + (u.account_created ? esc(new Date(Number(u.account_created) * 1000).toLocaleDateString()) : '') + '</span></div>'
  ).join('') || '<div class="muted">No registered Habbos yet.</div>';

  document.getElementById('community-photos').innerHTML = (communityData.photos || []).map(p =>
    '<div class="polaroid">' +
      '<img src="' + esc(p.url) + '" alt="Photo by ' + esc(p.username) + '" />' +
      '<div style="margin-top:6px;font-size:12px;">' + profileButton(p.username) + '<div class="muted">' + esc(p.room_name) + '</div></div>' +
    '</div>'
  ).join('') || '<div class="muted" style="grid-column:1/-1;">No in-game camera photos published yet.</div>';
}

function setRareFilter(cat) {
  rareFilter = cat;
  ['All', 'Super Rares', 'Rares', 'LTDs', 'Furni'].forEach(c => {
    const el = document.getElementById('rf-' + c);
    if (el) el.className = 'hbtn hbtn-sm ' + (c === cat ? 'hbtn-light' : 'hbtn-blue');
  });
  renderRaresTab();
}

async function loadRaresTab() {
  const res = await fetch('/api/rares');
  if (!res.ok) return;
  const data = await res.json();
  raresList = data.rares || [];
  renderRaresTab();
}

function renderRaresTab() {
  const q = (document.getElementById('rare-search').value || '').trim().toLowerCase();
  const filtered = raresList.filter(r => {
    if (rareFilter !== 'All' && r.category !== rareFilter) return false;
    return !q || String(r.name || '').toLowerCase().includes(q) || String(r.item_name || '').toLowerCase().includes(q);
  });
  document.getElementById('rares-grid').innerHTML = filtered.map(r =>
    '<div class="entity-card">' +
      '<div style="display:flex;gap:10px;align-items:center;">' +
        '<div class="furni-icon-box"><img src="' + esc(furniIconUrl(r.item_name, r.image_url)) + '" alt="' + esc(r.name) + '" onerror="rareFallback(this)" /></div>' +
        '<div style="flex:1;min-width:0;">' +
          '<b style="font-size:14px;">' + esc(r.name) + '</b>' +
          '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:4px;">' +
            '<span class="habbo-pill">' + esc(r.category) + '</span>' +
            (r.trend === 'up' ? '<span class="habbo-pill pill-green">&#9650; Rising</span>' :
             r.trend === 'down' ? '<span class="habbo-pill pill-red">&#9660; Dropping</span>' :
             '<span class="habbo-pill">&#8212; Stable</span>') +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid #e1ebf3;padding-top:6px;font-size:12.5px;">' +
        '<span class="gold">' + Number(r.credits_value || 0).toLocaleString() + ' Credits' +
          (Number(r.diamonds_value || 0) > 0 ? ' + ' + Number(r.diamonds_value) + ' Diamonds' : '') + '</span>' +
        '<span class="muted">Seen: ' + Number(r.circulation_count || 0) + '</span>' +
      '</div>' +
    '</div>'
  ).join('') || '<div class="muted">No rare values match your filter.</div>';
}

function renderLbRows(list, key, labelSuffix) {
  return (list || []).map((u, i) =>
    '<div class="row-item"><div style="display:flex;align-items:center;gap:8px;">' +
      '<img class="avatar-mini" src="' + avatarUrl(u.look, 'headonly=1&size=s') + '" alt="" onerror="imgFallback(this)" />' +
      '<span>#' + (i + 1) + ' ' + profileButton(u.username) + '</span>' +
    '</div><span class="gold">' + (key === 'online_time' ? formatHours(u[key]) : Number(u[key] || 0).toLocaleString() + ' ' + labelSuffix) + '</span></div>'
  ).join('') || '<div class="muted">No records yet.</div>';
}

async function loadHighscoresTab() {
  const res = await fetch('/api/highscores');
  if (!res.ok) return;
  highscoresData = await res.json();
  document.getElementById('lb-credits').innerHTML = renderLbRows(highscoresData.credits, 'credits', 'c');
  document.getElementById('lb-duckets').innerHTML = renderLbRows(highscoresData.duckets, 'duckets', 'px');
  document.getElementById('lb-diamonds').innerHTML = renderLbRows(highscoresData.diamonds, 'diamonds', 'd');
  document.getElementById('lb-respects').innerHTML = renderLbRows(highscoresData.respects, 'respects_received', '');
  document.getElementById('lb-achievements').innerHTML = renderLbRows(highscoresData.achievements, 'achievement_score', 'pts');
  document.getElementById('lb-onlinetime').innerHTML = renderLbRows(highscoresData.onlineTime, 'online_time', '');

  document.getElementById('lb-rooms').innerHTML = (highscoresData.topRooms || []).map((r, i) =>
    '<div class="row-item">' +
      '<div>#' + (i + 1) + ' <b>' + esc(r.name) + '</b> <span class="muted">by ' + profileButton(r.owner_name) + '</span></div>' +
      '<span class="habbo-pill pill-gold">Score ' + Number(r.score || 0) + ' &middot; ' + Number(r.users || 0) + '/' + Number(r.users_max || 25) + '</span>' +
    '</div>'
  ).join('') || '<div class="muted">No rated rooms yet.</div>';
}

async function loadEventsTab() {
  const res = await fetch('/api/events');
  if (!res.ok) return;
  const data = await res.json();
  eventsList = data.events || [];
  document.getElementById('events-grid').innerHTML = eventsList.map(ev =>
    '<div class="entity-card">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
        '<b style="font-size:14.5px;">' + esc(ev.title) + '</b>' +
        '<span class="habbo-pill pill-gold">' + esc(ev.starts_at) + '</span>' +
      '</div>' +
      '<div class="muted">' + esc(ev.description) + '</div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;font-size:12px;">' +
        '<span class="habbo-pill">Room: ' + esc(ev.room_name) + '</span>' +
        '<span class="habbo-pill pill-green">Prize: ' + esc(ev.prize_text) + '</span>' +
        (ev.badge_code ? '<span class="habbo-pill pill-gold">Badge: ' + esc(ev.badge_code) + '</span>' : '') +
      '</div>' +
    '</div>'
  ).join('') || '<div class="muted">No scheduled events right now.</div>';
}

function searchHabboFromHeader() {
  const u = document.getElementById('header-search-input').value.trim();
  if (u) void openProfileModal(u);
}
function searchHabboFromCommunity() {
  const u = document.getElementById('community-search').value.trim();
  if (u) void openProfileModal(u);
}

async function openProfileModal(username) {
  const res = await fetch('/api/profile?username=' + encodeURIComponent(username));
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { toast(data.error || 'Could not load Habbo Home.', 'err'); return; }
  const u = data.user || {};
  const st = data.stats || {};
  document.getElementById('modal-profile-title').textContent = u.username + ' — Habbo Home';

  const badgesHtml = (data.badges || []).map(b =>
    '<span class="badge-chip"><img src="' + badgeUrl(b.badge_code) + '" alt="" onerror="badgeFallback(this)" />' + esc(b.badge_code) + '</span>'
  ).join('') || '<span class="muted">No badges worn yet.</span>';

  const roomsHtml = (data.rooms || []).map(r =>
    '<div class="row-item"><b>' + esc(r.name) + '</b><span class="habbo-pill">' + Number(r.users || 0) + '/' + Number(r.users_max || 25) + '</span></div>'
  ).join('') || '<div class="muted">No public rooms.</div>';

  const groupsHtml = (data.groups || []).map(g =>
    '<div class="row-item"><b>' + esc(g.name) + '</b><span class="habbo-pill">Group</span></div>'
  ).join('') || '<div class="muted">Not in any groups.</div>';

  document.getElementById('modal-profile-body').innerHTML =
    '<div class="citizen-stage">' +
      '<div class="avatar-frame"><img src="' + avatarUrl(u.look, 'size=l&direction=3&head_direction=3&gesture=sml') + '" alt="" onerror="imgFallback(this)" /></div>' +
      '<div style="flex:1;">' +
        '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
          '<b style="font-size:19px;">' + esc(u.username) + '</b>' +
          '<span class="habbo-pill ' + (u.online ? 'pill-green' : '') + '">' + (u.online ? 'Online' : 'Offline') + '</span>' +
          '<span class="habbo-pill pill-gold">' + esc(u.rankName) + '</span>' +
        '</div>' +
        '<div class="motto-bubble" style="cursor:default;">' + esc(u.motto || 'Habbo Citizen') + '</div>' +
        '<div class="muted" style="margin-top:6px;">Score: <b>' + Number(st.achievementScore || 0).toLocaleString() + '</b> &middot; Respects: <b>' + Number(st.respectsReceived || 0) + '</b> &middot; Online: <b>' + formatHours(st.onlineTime) + '</b></div>' +
      '</div>' +
    '</div>' +
    '<div style="margin-bottom:12px;"><b>Badges</b><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">' + badgesHtml + '</div></div>' +
    '<div class="grid-2" style="margin-bottom:0;">' +
      '<div><b>Public Rooms</b><div style="margin-top:6px;">' + roomsHtml + '</div></div>' +
      '<div><b>Groups</b><div style="margin-top:6px;">' + groupsHtml + '</div></div>' +
    '</div>';
  document.getElementById('modal-profile').classList.add('open');
}

function renderAccountTab() {
  if (!currentUser || !bootstrapData) return;
  const s = currentUser.settings || {};
  const hasHc = Number(s.clubExpireTimestamp || 0) > Math.floor(Date.now() / 1000);
  document.getElementById('acct-motto').value = currentUser.motto || '';
  document.getElementById('acct-mail').value = currentUser.mail || '';
  document.getElementById('acct-gender').value = currentUser.gender === 'F' ? 'F' : 'M';
  document.getElementById('acct-sso-text').textContent = ssoRevealed ? (currentUser.sso || 'None') : '•••••••• (click Reveal)';

  document.getElementById('acct-summary').innerHTML =
    '<div class="citizen-stage">' +
      '<div class="avatar-frame"><img src="' + avatarUrl(currentUser.look, 'size=l&direction=3&head_direction=3') + '" alt="" onerror="imgFallback(this)" /></div>' +
      '<div>' +
        '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' +
          '<b style="font-size:18px;">' + esc(currentUser.username) + '</b>' +
          (hasHc ? '<span class="habbo-pill pill-gold">HC Member</span>' : '<span class="habbo-pill">Standard</span>') +
        '</div>' +
        '<div class="muted" style="margin-top:4px;">Achievement Score: <b>' + Number(s.achievementScore || 0).toLocaleString() + '</b></div>' +
        '<div class="muted">Respects Received: <b>' + Number(s.respectsReceived || 0) + '</b> &middot; Time Online: <b>' + formatHours(s.onlineTime) + '</b></div>' +
        '<div class="muted">Daily Claim Streak: <b>' + Number(currentUser.dailyClaim?.streak || 0) + ' / 7</b></div>' +
      '</div>' +
    '</div>' +
    '<div class="perks-strip">' +
      '<div class="perk-mini">Credits<br><b class="gold">' + Number(currentUser.credits || 0).toLocaleString() + '</b></div>' +
      '<div class="perk-mini">Duckets<br><b>' + Number(currentUser.duckets || 0).toLocaleString() + '</b></div>' +
      '<div class="perk-mini">Diamonds<br><b>' + Number(currentUser.diamonds || 0).toLocaleString() + '</b></div>' +
    '</div>';

  document.getElementById('acct-badges').innerHTML = (bootstrapData.badges || []).map(b =>
    '<span class="badge-chip" style="margin:0 5px 5px 0;"><img src="' + badgeUrl(b.badge_code) + '" alt="" onerror="badgeFallback(this)" />' + esc(b.badge_code) + '</span>'
  ).join('') || '<div class="muted">No badges yet.</div>';

  document.getElementById('acct-friends').innerHTML = (bootstrapData.friends || []).map(f =>
    '<div class="row-item"><div style="display:flex;align-items:center;gap:7px;">' +
      '<img class="avatar-mini" src="' + avatarUrl(f.look, 'headonly=1&size=s') + '" alt="" onerror="imgFallback(this)" />' +
      profileButton(f.username) + '</div><span class="' + (f.online ? 'online-dot' : 'offline-dot') + '"></span></div>'
  ).join('') || '<div class="muted">No friends added yet.</div>';

  document.getElementById('acct-rooms').innerHTML = (bootstrapData.myRooms || []).map(r =>
    '<div class="row-item"><b>' + esc(r.name) + '</b><span class="habbo-pill">' + Number(r.users || 0) + '/' + Number(r.users_max || 25) + '</span></div>'
  ).join('') || '<div class="muted">No rooms owned yet.</div>';

  document.getElementById('acct-groups').innerHTML = (bootstrapData.myGroups || []).map(g =>
    '<div class="row-item"><b>' + esc(g.name) + '</b><span class="habbo-pill">Member</span></div>'
  ).join('') || '<div class="muted">No groups joined yet.</div>';
}

function toggleSsoReveal() {
  ssoRevealed = !ssoRevealed;
  document.getElementById('acct-sso-toggle').textContent = ssoRevealed ? 'Hide' : 'Reveal';
  if (currentUser) {
    document.getElementById('acct-sso-text').textContent = ssoRevealed ? (currentUser.sso || 'None') : '•••••••• (click Reveal)';
  }
}

async function saveAccountSettings() {
  const motto = document.getElementById('acct-motto').value.trim();
  const mail = document.getElementById('acct-mail').value.trim();
  const gender = document.getElementById('acct-gender').value === 'F' ? 'F' : 'M';
  const currentPassword = document.getElementById('acct-cur-pass').value;
  const newPassword = document.getElementById('acct-new-pass').value;
  const res = await fetch('/api/settings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ motto, mail, gender, currentPassword, newPassword })
  });
  const d = await res.json().catch(() => ({}));
  if (!res.ok) { toast(d.error || 'Could not update settings.', 'err'); return; }
  document.getElementById('acct-cur-pass').value = '';
  document.getElementById('acct-new-pass').value = '';
  toast('Account settings saved cleanly!', 'ok');
  await loadBootstrap();
}

async function rotateSsoTicket() {
  const res = await fetch('/api/settings/sso', { method: 'POST' });
  if (!res.ok) { toast('Failed to rotate SSO ticket.', 'err'); return; }
  ssoRevealed = true;
  document.getElementById('acct-sso-toggle').textContent = 'Hide';
  toast('SSO ticket rotated!', 'ok');
  await loadBootstrap();
}

/* STAFF HOUSEKEEPING */
function showHkSubtab(pane) {
  ['news', 'mod', 'users', 'rares'].forEach(p => {
    document.getElementById('hk-pane-' + p).style.display = p === pane ? 'block' : 'none';
    document.getElementById('hk-st-' + p).className = 'hbtn hbtn-sm ' + (p === pane ? 'hbtn-blue' : 'hbtn-light');
  });
}

async function loadHousekeeping() {
  const res = await fetch('/api/hk/overview');
  if (!res.ok) return;
  hkData = await res.json();
  const st = hkData.stats || {};
  document.getElementById('hk-stat-users').textContent = Number(st.users || 0);
  document.getElementById('hk-stat-online').textContent = Number(st.online || 0);
  document.getElementById('hk-stat-rooms').textContent = Number(st.rooms || 0);
  document.getElementById('hk-stat-photos').textContent = Number(st.photos || 0);

  document.getElementById('hk-news-list').innerHTML = (hkData.news || []).map(n =>
    '<div class="row-item"><span><b>' + esc(n.title) + '</b></span><button class="hbtn hbtn-red hbtn-sm" onclick="hkDeleteNews(' + Number(n.id) + ')">Delete</button></div>'
  ).join('') || '<div class="muted">No news articles.</div>';

  document.getElementById('hk-events-list').innerHTML = (hkData.events || []).map(ev =>
    '<div class="row-item"><span><b>' + esc(ev.title) + '</b> <span class="muted">(' + esc(ev.starts_at) + ')</span></span><button class="hbtn hbtn-red hbtn-sm" onclick="hkDeleteEvent(' + Number(ev.id) + ')">Delete</button></div>'
  ).join('') || '<div class="muted">No events.</div>';

  document.getElementById('hk-bans-list').innerHTML = (hkData.bans || []).map(b =>
    '<div class="row-item"><div><b>' + esc(b.username) + '</b><div class="muted">' + esc(b.ban_reason) + '</div></div><button class="hbtn hbtn-green hbtn-sm" onclick="hkUnban(' + Number(b.id) + ')">Unban</button></div>'
  ).join('') || '<div class="muted">No active bans.</div>';

  document.getElementById('hk-audit-list').innerHTML = (hkData.auditLogs || []).map(l =>
    '<div class="row-item"><div><span class="gold">[' + esc(l.action) + ']</span> <b>' + esc(l.target_name) + '</b><div class="muted">' + esc(l.detail) + '</div></div><span class="muted">' + esc(l.staff_name) + '</span></div>'
  ).join('') || '<div class="muted">No audit logs yet.</div>';

  document.getElementById('hk-rares-list').innerHTML = (hkData.rares || []).map(r =>
    '<div class="row-item"><span><b>' + esc(r.name) + '</b> (' + Number(r.credits_value || 0) + 'c)</span><button class="hbtn hbtn-red hbtn-sm" onclick="hkDeleteRare(' + Number(r.id) + ')">Remove</button></div>'
  ).join('') || '<div class="muted">No rares.</div>';

  document.getElementById('hk-vouchers-list').innerHTML = (hkData.vouchers || []).map(v =>
    '<div class="row-item"><span><b>' + esc(v.code) + '</b> (' + Number(v.uses_count || 0) + '/' + Number(v.max_uses || 0) + ')</span><button class="hbtn hbtn-red hbtn-sm" onclick="hkDeleteVoucher(' + Number(v.id) + ')">Delete</button></div>'
  ).join('') || '<div class="muted">No vouchers.</div>';

  renderHkUsers();
}

function renderHkUsers() {
  if (!hkData) return;
  const q = (document.getElementById('hk-user-search').value || '').trim().toLowerCase();
  const list = (hkData.users || []).filter(u => !q || String(u.username || '').toLowerCase().includes(q));
  document.getElementById('hk-users-list').innerHTML = list.slice(0, 60).map(u =>
    '<div class="row-item"><div><b>#' + Number(u.id) + ' ' + esc(u.username) + '</b> <span class="habbo-pill">R' + Number(u.rank) + '</span>' +
      '<div class="muted">' + Number(u.credits).toLocaleString() + 'c &middot; ' + Number(u.duckets).toLocaleString() + 'px &middot; ' + Number(u.diamonds).toLocaleString() + 'd</div></div>' +
      '<button class="hbtn hbtn-light hbtn-sm" onclick="selectHkUser(' + Number(u.id) + ')">Edit</button></div>'
  ).join('') || '<div class="muted">No matching users.</div>';
}

function selectHkUser(uid) {
  const u = (hkData && hkData.users || []).find(x => Number(x.id) === Number(uid));
  if (!u) return;
  document.getElementById('hk-edit-id').value = u.id;
  document.getElementById('hk-edit-username').value = u.username;
  document.getElementById('hk-edit-credits').value = u.credits;
  document.getElementById('hk-edit-duckets').value = u.duckets;
  document.getElementById('hk-edit-diamonds').value = u.diamonds;
  document.getElementById('hk-edit-rank').value = u.rank;
  document.getElementById('hk-edit-motto').value = u.motto || '';
  document.getElementById('hk-badge-uid').value = u.id;
}

async function hkSendAlert() {
  const message = document.getElementById('hk-alert-msg').value.trim();
  if (!message) return;
  const res = await fetch('/api/hk/alert', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message }) });
  const d = await res.json().catch(() => ({}));
  toast(res.ok ? (d.rconSent ? 'Hotel alert sent via RCON!' : 'Alert logged (RCON disabled/offline).') : (d.error || 'Failed'), res.ok ? 'ok' : 'err');
  if (res.ok) document.getElementById('hk-alert-msg').value = '';
}

async function hkUpdateCatalog() {
  const res = await fetch('/api/hk/update-catalog', { method: 'POST' });
  const d = await res.json().catch(() => ({}));
  toast(res.ok ? (d.rconSent ? 'Catalog reloaded via RCON!' : 'Logged reload (RCON disabled/offline).') : 'Failed', res.ok ? 'ok' : 'err');
}

async function hkPostNews() {
  const title = document.getElementById('hk-news-title').value.trim();
  const short_story = document.getElementById('hk-news-summary').value.trim();
  const full_story = document.getElementById('hk-news-story').value.trim();
  const banner_color = document.getElementById('hk-news-color').value;
  if (!title) return;
  const res = await fetch('/api/hk/news', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, short_story: short_story || full_story.slice(0, 200), full_story: full_story || short_story, banner_color })
  });
  if (res.ok) {
    document.getElementById('hk-news-title').value = '';
    document.getElementById('hk-news-summary').value = '';
    document.getElementById('hk-news-story').value = '';
    toast('News article published!', 'ok');
    await Promise.all([loadBootstrap(), loadHousekeeping()]);
  }
}

async function hkDeleteNews(id) {
  await fetch('/api/hk/news/delete', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
  await Promise.all([loadBootstrap(), loadHousekeeping()]);
}

async function hkCreateEvent() {
  const title = document.getElementById('hk-evt-title').value.trim();
  if (!title) return;
  const res = await fetch('/api/hk/event', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title,
      room_name: document.getElementById('hk-evt-room').value.trim() || 'Event Arena',
      starts_at: document.getElementById('hk-evt-time').value.trim() || 'Soon',
      prize_text: document.getElementById('hk-evt-prize').value.trim() || 'Credits & Badge',
      badge_code: document.getElementById('hk-evt-badge').value.trim().toUpperCase(),
      description: document.getElementById('hk-evt-desc').value.trim() || 'Join us for a live hotel event!'
    })
  });
  if (res.ok) {
    document.getElementById('hk-evt-title').value = '';
    document.getElementById('hk-evt-desc').value = '';
    toast('Event created!', 'ok');
    await Promise.all([loadBootstrap(), loadHousekeeping()]);
  }
}

async function hkDeleteEvent(id) {
  await fetch('/api/hk/event/delete', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
  await Promise.all([loadBootstrap(), loadHousekeeping()]);
}

async function hkBan() {
  const username = document.getElementById('hk-ban-user').value.trim();
  const reason = document.getElementById('hk-ban-reason').value.trim() || 'Banned by Hotel Staff';
  const hours = Number(document.getElementById('hk-ban-hours').value || 0);
  const res = await fetch('/api/hk/ban', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, reason, hours }) });
  const d = await res.json().catch(() => ({}));
  toast(d.message || d.error || 'Done', res.ok ? 'ok' : 'err');
  if (res.ok) void loadHousekeeping();
}

async function hkUnban(id) {
  await fetch('/api/hk/unban', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
  toast('Ban removed.', 'ok');
  void loadHousekeeping();
}

async function hkSaveUser() {
  const id = Number(document.getElementById('hk-edit-id').value);
  if (!id) { toast('Select a user first.', 'err'); return; }
  const res = await fetch('/api/hk/user', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      id,
      credits: Number(document.getElementById('hk-edit-credits').value || 0),
      duckets: Number(document.getElementById('hk-edit-duckets').value || 0),
      diamonds: Number(document.getElementById('hk-edit-diamonds').value || 0),
      rank: Number(document.getElementById('hk-edit-rank').value || 1),
      motto: document.getElementById('hk-edit-motto').value.trim()
    })
  });
  const d = await res.json().catch(() => ({}));
  toast(res.ok ? 'User updated!' : (d.error || 'Update failed'), res.ok ? 'ok' : 'err');
  if (res.ok) void loadHousekeeping();
}

async function hkGiveBadge() {
  const user_id = Number(document.getElementById('hk-badge-uid').value);
  const code = document.getElementById('hk-badge-code').value.trim().toUpperCase();
  const res = await fetch('/api/hk/badge', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user_id, code }) });
  const d = await res.json().catch(() => ({}));
  toast(res.ok ? ('Badge ' + code + ' given!') : (d.error || 'Failed'), res.ok ? 'ok' : 'err');
  if (res.ok) document.getElementById('hk-badge-code').value = '';
}

async function hkCreateRare() {
  const name = document.getElementById('hk-rare-name').value.trim();
  if (!name) return;
  const res = await fetch('/api/hk/rare', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name,
      category: document.getElementById('hk-rare-cat').value,
      trend: document.getElementById('hk-rare-trend').value,
      credits_value: Number(document.getElementById('hk-rare-credits').value || 0),
      diamonds_value: Number(document.getElementById('hk-rare-diamonds').value || 0),
      item_name: document.getElementById('hk-rare-item').value.trim(),
      circulation_count: Number(document.getElementById('hk-rare-circ').value || 0)
    })
  });
  const d = await res.json().catch(() => ({}));
  toast(res.ok ? 'Rare value saved!' : (d.error || 'Failed'), res.ok ? 'ok' : 'err');
  if (res.ok) {
    document.getElementById('hk-rare-name').value = '';
    await Promise.all([loadBootstrap(), loadHousekeeping()]);
  }
}

async function hkDeleteRare(id) {
  await fetch('/api/hk/rare/delete', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
  await Promise.all([loadBootstrap(), loadHousekeeping()]);
}

async function hkCreateVoucher() {
  const code = document.getElementById('hk-v-code').value.trim().toUpperCase();
  if (!code) return;
  const res = await fetch('/api/hk/voucher', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      code,
      credits: Number(document.getElementById('hk-v-credits').value || 0),
      duckets: Number(document.getElementById('hk-v-duckets').value || 0),
      diamonds: Number(document.getElementById('hk-v-diamonds').value || 0),
      max_uses: Number(document.getElementById('hk-v-max').value || 100),
      badge_code: document.getElementById('hk-v-badge').value.trim().toUpperCase()
    })
  });
  const d = await res.json().catch(() => ({}));
  toast(res.ok ? ('Voucher ' + code + ' created!') : (d.error || 'Failed'), res.ok ? 'ok' : 'err');
  if (res.ok) {
    document.getElementById('hk-v-code').value = '';
    void loadHousekeeping();
  }
}

async function hkDeleteVoucher(id) {
  await fetch('/api/hk/voucher/delete', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
  void loadHousekeeping();
}

loadBootstrap();
setInterval(() => {
  if (activeTab === 'home') stepPromo(1);
}, 7500);
</script>
</body>
</html>`;
}
