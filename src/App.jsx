import React, { useState, useMemo, useEffect, useRef } from "react";

/* ═══════════════════════════════════════════════════════════
   RUANG UNRI — peminjaman ruang kuliah, Universitas Riau
   Mobile-first. Tiga tab: Peta · Cari · Booking saya.
   ═══════════════════════════════════════════════════════════ */

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap');

:root{
  --ink:#0E141C; --surface:#161E29; --raised:#1E2836; --raised2:#26313F;
  --line:#2E3B4B; --soft:#212C3A;
  --text:#E7EDF5; --muted:#8B9BB0; --faint:#5D6C80;
  --bone:#EFE9DC;
  --free:#34C48A; --booked:#E8A33D; --busy:#E5484D;
  --navh:60px;
}
*{box-sizing:border-box}
html,body{margin:0}
.ru{background:var(--ink);color:var(--text);min-height:100vh;
  font-family:'Plus Jakarta Sans',system-ui,sans-serif;-webkit-font-smoothing:antialiased;letter-spacing:-.011em}
.mono{font-family:'JetBrains Mono',ui-monospace,monospace}
.disp{font-family:'Bricolage Grotesque','Plus Jakarta Sans',sans-serif}
button{font-family:inherit;cursor:pointer;border:none;background:none;color:inherit;padding:0}
input,select,textarea{font-family:inherit}
:focus-visible{outline:2px solid var(--bone);outline-offset:2px;border-radius:6px}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}

.wrap{max-width:1180px;margin:0 auto}
.pad{padding-left:16px;padding-right:16px}

/* ── top bar ── */
.top{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px 10px}
.brand h1{margin:0;font-size:18px;font-weight:800;letter-spacing:-.035em;display:flex;align-items:center;gap:7px}
.brand h1 i{width:6px;height:6px;border-radius:50%;background:var(--bone);display:block}
.brand small{display:block;color:var(--faint);font-size:10px;letter-spacing:.14em;text-transform:uppercase;font-weight:700;margin-top:3px}
.avatar{width:38px;height:38px;border-radius:50%;background:var(--raised2);border:1px solid var(--line);
  display:grid;place-items:center;font-size:12.5px;font-weight:800;flex:0 0 auto;letter-spacing:-.02em}
.rule{height:1px;background:linear-gradient(90deg,rgba(239,233,220,.3),rgba(239,233,220,.04) 60%,transparent);margin:0 16px}

/* ── date strip ── */
.dates{display:flex;gap:6px;overflow-x:auto;padding:12px 16px 3px;scrollbar-width:none;
  position:sticky;top:0;z-index:20;background:linear-gradient(var(--ink) 72%,rgba(14,20,28,0))}
.dates::-webkit-scrollbar{display:none}
.dchip{flex:0 0 auto;min-width:52px;padding:8px 8px 9px;border-radius:12px;background:var(--surface);
  border:1px solid var(--soft);text-align:center;transition:.14s}
.dchip span{display:block;font-size:9px;letter-spacing:.1em;text-transform:uppercase;color:var(--faint);font-weight:800}
.dchip b{display:block;font-size:16px;font-weight:700;line-height:1.2;margin-top:2px}
.dchip.on{background:var(--bone);border-color:var(--bone);color:#0E141C}
.dchip.on span{color:#6a6353}
.dchip.wknd b{color:var(--faint)}
.dchip.on.wknd b{color:#0E141C}

/* ── segmented ── */
.seg{display:flex;gap:2px;background:var(--surface);border:1px solid var(--soft);border-radius:12px;padding:3px}
.seg button{padding:7px 13px;border-radius:9px;font-size:12.5px;font-weight:700;color:var(--muted);min-height:34px}
.seg button.on{background:var(--raised2);color:var(--text)}
.row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 16px 0}

/* ── intro card ── */
.intro{margin:12px 16px 0;background:var(--surface);border:1px solid var(--soft);border-radius:14px;padding:13px 14px;position:relative}
.intro h4{margin:0 0 8px;font-size:13px;font-weight:800;letter-spacing:-.02em}
.intro ul{margin:0;padding:0;list-style:none;display:grid;gap:6px}
.intro li{display:flex;gap:9px;align-items:flex-start;font-size:12px;color:var(--muted);line-height:1.4}
.intro li i{width:9px;height:9px;border-radius:3px;flex:0 0 auto;margin-top:3px}
.intro li b{color:var(--text);font-weight:700}
.intro .close{position:absolute;top:9px;right:9px;width:30px;height:30px;display:grid;place-items:center;color:var(--faint)}

/* ── floor plate ── */
.mapwrap{padding:12px 16px 0}
.plate{position:relative;width:100%;border:1px solid var(--line);border-radius:15px;overflow:hidden;
  background:repeating-linear-gradient(90deg,rgba(255,255,255,.016) 0 1px,transparent 1px 24px),
             repeating-linear-gradient(0deg,rgba(255,255,255,.016) 0 1px,transparent 1px 24px),var(--surface)}
.plate:after{content:'';position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 0 6px rgba(14,20,28,.5)}
.corr{position:absolute;background:rgba(255,255,255,.026);border-top:1px dashed var(--line);border-bottom:1px dashed var(--line)}
.corr span{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-size:8px;letter-spacing:.22em;
  text-transform:uppercase;color:var(--faint);font-weight:800;white-space:nowrap}
.rm{position:absolute;border-radius:8px;padding:6px 6px 5px;display:flex;flex-direction:column;
  justify-content:space-between;text-align:left;overflow:hidden;transition:transform .12s,opacity .14s}
.rm:active{transform:scale(.97)}
.rm .hd{display:flex;align-items:center;gap:4px}
.rm .code{font-size:clamp(10px,3vw,13.5px);font-weight:700;letter-spacing:-.02em;line-height:1}
.rm .nm{font-size:clamp(7px,1.95vw,9.5px);opacity:.62;font-weight:600;line-height:1.15;margin-top:3px}
.rm .cap{font-size:clamp(7.5px,2.1vw,10px);font-weight:600;opacity:.8}
.rm.busy:before{content:'';position:absolute;inset:0;pointer-events:none;
  background:repeating-linear-gradient(-45deg,rgba(229,72,77,.16) 0 4px,transparent 4px 9px)}
.rm.svc{background:repeating-linear-gradient(45deg,rgba(255,255,255,.04) 0 5px,transparent 5px 10px);
  border:1px solid var(--soft);color:var(--faint);align-items:center;justify-content:center;text-align:center;
  font-size:clamp(7px,1.9vw,9px);font-weight:800;letter-spacing:.07em}
.rm.dim{opacity:.2}
.rm.sel{box-shadow:0 0 0 2px var(--bone),0 0 0 7px rgba(239,233,220,.13)}
.dot-mine{position:absolute;top:5px;right:5px;width:6px;height:6px;border-radius:50%;background:var(--bone)}

.legend{display:flex;gap:13px;flex-wrap:wrap;padding:12px 16px 0}
.lg{display:flex;align-items:center;gap:6px;font-size:11.5px;color:var(--muted);font-weight:600}
.lg i{width:9px;height:9px;border-radius:3px}
.lg b{color:var(--text);font-weight:800}

/* ── search ── */
.search{display:flex;align-items:center;gap:9px;background:var(--surface);border:1px solid var(--soft);
  border-radius:13px;padding:0 13px;height:46px;margin:12px 16px 0}
.search input{flex:1;min-width:0;background:none;border:none;color:var(--text);font-size:15px;outline:none}
.search input::placeholder{color:var(--faint)}
.chips{display:flex;gap:6px;overflow-x:auto;padding:10px 16px 0;scrollbar-width:none}
.chips::-webkit-scrollbar{display:none}
.chip{flex:0 0 auto;padding:8px 13px;border-radius:999px;font-size:12.5px;font-weight:700;min-height:36px;
  background:var(--surface);border:1px solid var(--soft);color:var(--muted);transition:.14s;white-space:nowrap}
.chip.on{background:var(--bone);color:#0E141C;border-color:var(--bone)}

/* ── cards ── */
.list{padding:12px 16px 0;display:grid;gap:8px}
.card{display:flex;gap:12px;align-items:stretch;background:var(--surface);border:1px solid var(--soft);
  border-radius:14px;padding:13px;text-align:left;width:100%}
.bar{width:3px;border-radius:3px;flex:0 0 3px}
.card h3{margin:0;font-size:15px;font-weight:800;letter-spacing:-.025em}
.card .sub{margin:3px 0 0;font-size:12px;color:var(--muted);line-height:1.4}
.card .meta{margin:5px 0 0;font-size:11px;color:var(--faint);font-weight:600}
.pill{font-size:10px;font-weight:800;padding:4px 9px;border-radius:999px;white-space:nowrap;letter-spacing:.02em}
.grp{font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:var(--faint);font-weight:800;padding:18px 16px 2px}
.empty{margin:14px 16px 0;padding:26px 18px;text-align:center;background:var(--surface);
  border:1px dashed var(--line);border-radius:15px}
.empty p{margin:0 0 14px;font-size:13.5px;color:var(--muted);line-height:1.5;font-weight:500}
.ghostbtn{padding:11px 18px;border-radius:11px;border:1px solid var(--line);font-size:13px;font-weight:700;color:var(--text)}

/* ── time instrument ── */
.scrub{position:fixed;left:0;right:0;bottom:var(--navh);z-index:35;background:rgba(14,20,28,.94);
  backdrop-filter:blur(16px);border-top:1px solid var(--line)}
.scrub-in{max-width:1180px;margin:0 auto;padding:9px 16px 6px}
.st{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}
.bigtime{font-size:24px;font-weight:700;letter-spacing:-.05em;line-height:1;display:flex;align-items:baseline;gap:9px}
.bigtime em{font-style:normal;font-size:10px;color:var(--faint);letter-spacing:.13em;text-transform:uppercase;font-weight:800}
.nowbtn{padding:8px 14px;border-radius:999px;background:var(--bone);color:#0E141C;font-size:12px;font-weight:800;min-height:36px}
.nowbtn.off{background:transparent;border:1px solid var(--line);color:var(--muted)}
.ribbon{display:flex;align-items:flex-end;gap:1.5px;height:26px;margin-bottom:1px}
.ribbon i{flex:1;border-radius:2px 2px 0 0;background:var(--raised2);min-height:2px;transition:.15s}
input[type=range]{width:100%;-webkit-appearance:none;background:transparent;height:24px;margin:0;display:block}
input[type=range]::-webkit-slider-runnable-track{height:4px;border-radius:2px;background:var(--raised2)}
input[type=range]::-moz-range-track{height:4px;border-radius:2px;background:var(--raised2)}
input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;border-radius:50%;
  background:var(--bone);margin-top:-10px;box-shadow:0 2px 12px rgba(0,0,0,.6)}
input[type=range]::-moz-range-thumb{width:24px;height:24px;border-radius:50%;background:var(--bone);border:none}
.ticks{display:flex;justify-content:space-between;font-size:9px;color:var(--faint);font-weight:700;margin-top:-3px}

/* ── bottom nav ── */
.nav{position:fixed;left:0;right:0;bottom:0;z-index:45;height:calc(var(--navh) + env(safe-area-inset-bottom));
  padding-bottom:env(safe-area-inset-bottom);background:rgba(12,17,24,.97);backdrop-filter:blur(16px);
  border-top:1px solid var(--line);display:flex}
.nav-in{max-width:1180px;margin:0 auto;display:flex;width:100%}
.nav button{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;
  color:var(--faint);font-size:10px;font-weight:700;letter-spacing:.02em;position:relative}
.nav button.on{color:var(--text)}
.nav .badge{position:absolute;top:8px;left:calc(50% + 7px);min-width:16px;height:16px;border-radius:8px;
  background:var(--booked);color:#0E141C;font-size:9.5px;font-weight:800;display:grid;place-items:center;padding:0 4px}

/* ── sheet ── */
.scrim{position:fixed;inset:0;background:rgba(5,9,14,.7);z-index:50;animation:fade .16s}
.sheet{position:fixed;left:0;right:0;bottom:0;z-index:60;background:var(--surface);border-top:1px solid var(--line);
  border-radius:22px 22px 0 0;max-height:90vh;overflow-y:auto;animation:up .26s cubic-bezier(.22,1,.36,1);
  overscroll-behavior:contain}
@keyframes up{from{transform:translateY(100%)}to{transform:none}}
@keyframes fade{from{opacity:0}to{opacity:1}}
.grab{width:36px;height:4px;border-radius:3px;background:var(--line);margin:10px auto 0}
.sh{padding:14px 18px calc(26px + env(safe-area-inset-bottom))}
.sh-hd{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
.sh-hd h2{margin:0;font-size:24px;font-weight:800;letter-spacing:-.04em}
.sh-hd p{margin:5px 0 0;font-size:12.5px;color:var(--muted);font-weight:500}
.banner{margin-top:14px;padding:12px 13px;border-radius:12px;font-size:12.5px;font-weight:600;line-height:1.45}
.sec{font-size:10px;letter-spacing:.17em;text-transform:uppercase;color:var(--faint);font-weight:800;margin:22px 0 9px}
.facs{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:7px}
.fac{background:var(--raised);border:1px solid var(--soft);border-radius:11px;padding:10px}
.fac b{display:block;font-size:12.5px;font-weight:700;margin-top:6px}
.fac span{font-size:9px;color:var(--faint);letter-spacing:.09em;text-transform:uppercase;font-weight:800}
.fac.off{opacity:.32}
.tl{position:relative;height:36px;background:var(--raised);border:1px solid var(--soft);border-radius:9px;overflow:hidden}
.tl .s{position:absolute;top:0;bottom:0;display:flex;align-items:center;padding-left:5px;font-size:9px;font-weight:800;white-space:nowrap;overflow:hidden}
.tl .cur{position:absolute;top:-2px;bottom:-2px;width:2px;background:var(--bone);box-shadow:0 0 9px rgba(239,233,220,.7)}
.tlx{display:flex;justify-content:space-between;font-size:9px;color:var(--faint);margin-top:5px;font-weight:700}
.sess{display:flex;gap:12px;padding:11px 0;border-bottom:1px solid var(--soft)}
.sess:last-child{border-bottom:none}
.sess .t{font-size:11px;font-weight:800;color:var(--muted);white-space:nowrap;line-height:1.5}
.sess b{font-size:13.5px;font-weight:700;display:block;letter-spacing:-.02em}
.sess p{margin:2px 0 0;font-size:11.5px;color:var(--faint)}
.slots{display:grid;grid-template-columns:1fr 1fr;gap:7px}
.slot{padding:11px 10px;border-radius:12px;background:var(--raised);border:1px solid var(--line);text-align:left;min-height:56px}
.slot b{display:block;font-size:13px;font-weight:700}
.slot span{display:block;font-size:10px;color:var(--faint);font-weight:700;margin-top:2px}
.slot.on{background:var(--bone);border-color:var(--bone);color:#0E141C}
.slot.on span{color:#6a6353}
.slot:disabled{opacity:.34;cursor:not-allowed}
.form{display:grid;gap:10px;margin-top:12px}
label span.lb{display:block;font-size:10px;letter-spacing:.11em;text-transform:uppercase;color:var(--faint);font-weight:800;margin-bottom:6px}
.inp{width:100%;background:var(--raised);border:1px solid var(--line);border-radius:11px;height:48px;padding:0 13px;
  color:var(--text);font-size:15px;outline:none}
.inp::placeholder{color:var(--faint)}
select.inp{appearance:none;background-image:linear-gradient(45deg,transparent 50%,var(--muted) 50%),linear-gradient(135deg,var(--muted) 50%,transparent 50%);
  background-position:calc(100% - 18px) 21px,calc(100% - 13px) 21px;background-size:5px 5px;background-repeat:no-repeat}
.cta{height:52px;border-radius:13px;background:var(--bone);color:#0E141C;font-size:15px;font-weight:800;width:100%;
  display:flex;align-items:center;justify-content:center;gap:8px}
.cta:disabled{opacity:.34}
.cta.red{background:var(--busy);color:#fff}
.cta.line{background:transparent;border:1px solid var(--line);color:var(--text)}
.hint{margin:8px 0 0;font-size:11.5px;color:var(--faint);text-align:center;line-height:1.5}
.err{font-size:12.5px;color:var(--busy);font-weight:700}
.alt{display:flex;align-items:center;gap:10px;padding:11px 12px;background:var(--raised);border:1px solid var(--soft);
  border-radius:12px;width:100%;text-align:left;margin-bottom:7px}
.alt b{font-size:13.5px;font-weight:700}
.alt p{margin:2px 0 0;font-size:11px;color:var(--faint);font-weight:600}
.toast{position:fixed;left:16px;right:16px;bottom:calc(var(--navh) + 18px);z-index:70;background:var(--bone);color:#0E141C;
  border-radius:14px;padding:13px 15px;font-size:13px;font-weight:700;box-shadow:0 14px 44px rgba(0,0,0,.55);
  display:flex;align-items:center;justify-content:space-between;gap:12px;max-width:440px;margin:0 auto;
  animation:up .2s cubic-bezier(.22,1,.36,1)}
.toast button{font-size:12.5px;font-weight:800;text-decoration:underline;white-space:nowrap}

@media(min-width:900px){
  .cols{display:grid;grid-template-columns:1fr 370px;gap:0 24px;align-items:start}
  .sheet{position:sticky;top:14px;border:1px solid var(--line);border-radius:18px;animation:none;
    max-height:calc(100vh - 190px);margin-top:12px}
  .scrim{display:none}.grab{display:none}
  .nav{position:sticky;bottom:0}
  .toast{left:auto;right:26px;margin:0}
}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;

/* ── time ───────────────────────────────────────────────── */
const D0 = 420, D1 = 1260;
const fmt = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}.${String(m % 60).padStart(2, "0")}`;
const HARI = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const rnd = (s) => hash(s) / 4294967295;
const uid = () => Math.random().toString(36).slice(2, 9);

const SESI = [
  { n: 1, start: 450, end: 550 }, { n: 2, start: 560, end: 660 }, { n: 3, start: 670, end: 770 },
  { n: 4, start: 810, end: 910 }, { n: 5, start: 920, end: 1020 }, { n: 6, start: 1140, end: 1240 },
];

/* ── floors (unit space 100 × 112) ──────────────────────── */
const VW = 100, VH = 112;
const R = (code, name, cap, fac, x, y, w, h, kind = "Kelas") => ({ id: code, code, short: code.split(" ")[1], name, cap, fac, x, y, w, h, kind });
const S = (name, x, y, w, h) => ({ id: "s" + x + y + name, code: name, kind: "svc", x, y, w, h });

const FLOORS = [
  { label: "Lantai 1", short: "L1", rooms: [
    R("GKB 1.01", "Ruang Kuliah", 40, ["ac", "proj", "wifi"], 2, 4, 23, 44),
    R("GKB 1.02", "Ruang Kuliah", 40, ["ac", "proj", "wifi", "sound"], 26, 4, 23, 44),
    R("GKB 1.03", "Ruang Kuliah", 30, ["proj", "wifi"], 50, 4, 20, 44),
    R("GKB 1.04", "Lab Komputer", 35, ["ac", "proj", "wifi", "sound"], 71, 4, 27, 44, "Lab"),
    R("GKB 1.05", "Ruang Kuliah", 32, ["ac", "wifi"], 2, 62, 21, 44),
    R("GKB 1.06", "Ruang Kuliah", 32, ["ac", "proj", "wifi"], 24, 62, 21, 44),
    R("GKB 1.07", "Aula Mini", 90, ["ac", "proj", "wifi", "sound"], 46, 62, 30, 44, "Aula"),
    S("Toilet", 77, 62, 21, 20), S("Tangga", 77, 84, 21, 22)] },
  { label: "Lantai 2", short: "L2", rooms: [
    R("GKB 2.01", "Ruang Kuliah", 45, ["ac", "proj", "wifi", "sound"], 2, 4, 22, 44),
    R("GKB 2.02", "Ruang Kuliah", 40, ["ac", "proj", "wifi"], 25, 4, 22, 44),
    R("GKB 2.03", "Lab Jaringan", 30, ["ac", "proj", "wifi"], 48, 4, 26, 44, "Lab"),
    R("GKB 2.04", "Ruang Kuliah", 38, ["ac", "wifi"], 75, 4, 23, 44),
    R("GKB 2.05", "Ruang Kuliah", 48, ["ac", "proj", "wifi", "sound"], 2, 62, 26, 44),
    R("GKB 2.06", "Ruang Kuliah", 44, ["ac", "proj", "wifi"], 29, 62, 26, 44),
    R("GKB 2.07", "Studio Gambar", 24, ["ac", "wifi"], 56, 62, 20, 44, "Studio"),
    S("Tangga", 77, 62, 21, 20), S("Gudang", 77, 84, 21, 22)] },
  { label: "Lantai 3", short: "L3", rooms: [
    R("GKB 3.01", "Ruang Kuliah", 60, ["ac", "proj", "wifi", "sound"], 2, 4, 30, 44),
    R("GKB 3.02", "Ruang Kuliah", 30, ["proj", "wifi"], 33, 4, 20, 44),
    R("GKB 3.03", "Ruang Kuliah", 30, ["ac", "wifi"], 54, 4, 20, 44),
    R("GKB 3.04", "Lab Multimedia", 28, ["ac", "proj", "wifi", "sound"], 75, 4, 23, 44, "Lab"),
    R("GKB 3.05", "Ruang Seminar", 70, ["ac", "proj", "wifi", "sound"], 2, 62, 34, 44, "Seminar"),
    R("GKB 3.06", "Ruang Kuliah", 36, ["ac", "proj", "wifi"], 37, 62, 20, 44),
    R("GKB 3.07", "Ruang Kuliah", 26, ["wifi"], 58, 62, 18, 44),
    S("Tangga & Toilet", 77, 62, 21, 44)] },
];
const ALL = FLOORS.flatMap((f, i) => f.rooms.filter((r) => r.kind !== "svc").map((r) => ({ ...r, fl: i })));
const findRoom = (id) => ALL.find((r) => r.id === id);

const MK = [
  ["Basis Data Lanjut", "Dr. Rahmat Hidayat", "TI-4A"], ["Kalkulus II", "Sri Wahyuni, M.Si.", "MTK-2B"],
  ["Struktur Beton", "Ir. Bambang Suryo", "TS-6A"], ["Metodologi Penelitian", "Dr. Ninik Astuti", "MJ-5C"],
  ["Pemrograman Web", "Fajar Ramadhan, M.Kom.", "TI-3B"], ["Kimia Dasar", "Dr. Lestari Utami", "KIM-1A"],
  ["Ekonomi Makro", "Hendra Gunawan, M.E.", "EP-4A"], ["Mekanika Fluida", "Dr. Yusuf Anwar", "TM-5A"],
  ["Statistika Terapan", "Ratna Dewi, M.Stat.", "STA-3A"], ["Bahasa Inggris Akademik", "Maya Sari, M.Pd.", "PBI-2A"],
];
const gen = (rid, key, dow) => dow === 0 ? [] : SESI.flatMap(({ start, end }, i) => {
  const s = rid + key + i;
  if (rnd(s) >= (i === 5 ? 0.2 : 0.44)) return [];
  const m = MK[Math.floor(rnd(s + "m") * MK.length)];
  return [{ id: "g" + rid + i, start, end, mk: m[0], dosen: m[1], kelas: m[2], status: "approved" }];
});

/* ── icons ──────────────────────────────────────────────── */
const sv = (d, p = {}) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={p.sw || 1.8} strokeLinecap="round" strokeLinejoin="round" width={p.w || 18} height={p.w || 18} style={p.style}>{d}</svg>;
const I = {
  ac: (p) => sv(<><path d="M12 2v20M12 6l4-3M12 6 8 3M12 18l4 3M12 18l-4 3M3.5 7l17 10M20.5 7l-17 10" /></>, p),
  proj: (p) => sv(<><rect x="2" y="7" width="15" height="10" rx="2" /><circle cx="9.5" cy="12" r="2.6" /><path d="M19 9.5 22 7v10l-3-2.5" /></>, p),
  wifi: (p) => sv(<><path d="M2.5 9a14 14 0 0 1 19 0M6 12.6a9 9 0 0 1 12 0M9.4 16.2a4.2 4.2 0 0 1 5.2 0" /><circle cx="12" cy="19.6" r=".9" fill="currentColor" /></>, p),
  sound: (p) => sv(<><path d="M4 9v6h3.5L13 19.5v-15L7.5 9H4z" /><path d="M16.5 9.2a4 4 0 0 1 0 5.6M19.4 6.4a8 8 0 0 1 0 11.2" /></>, p),
  seat: (p) => sv(<><path d="M6 10V5.5A1.5 1.5 0 0 1 7.5 4h9A1.5 1.5 0 0 1 18 5.5V10M4 10h16v5H4zM6 15v4M18 15v4" /></>, p),
  search: (p) => sv(<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.6-3.6" /></>, p),
  x: (p) => sv(<path d="M18 6 6 18M6 6l12 12" />, p),
  map: (p) => sv(<><path d="M9 4 3 6.5v13L9 17l6 2.5 6-2.5v-13L15 6.5 9 4z" /><path d="M9 4v13M15 6.5v13" /></>, p),
  cal: (p) => sv(<><rect x="3" y="5" width="18" height="16" rx="2.5" /><path d="M3 10h18M8 3v4M16 3v4M9.5 15.5l1.8 1.8 3.5-3.6" /></>, p),
  chk: (p) => sv(<path d="M4 12.5 9 17.5 20 6.5" />, { ...p, sw: 2.4 }),
  arrow: (p) => sv(<path d="M9 5.5 15.5 12 9 18.5" />, p),
  bolt: (p) => sv(<path d="M13 2 4.5 13.5H11l-1 8.5 8.5-11.5H12l1-8.5z" />, p),
  door: (p) => sv(<><path d="M15 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21H15M15 3l4 1.6v14.8L15 21V3z" /><circle cx="16.6" cy="12" r=".9" fill="currentColor" /></>, p),
  info: (p) => sv(<><circle cx="12" cy="12" r="9" /><path d="M12 11v5.5M12 7.8v.2" /></>, p),
};
const FAC = { ac: ["AC", I.ac], proj: ["Proyektor", I.proj], wifi: ["Wi-Fi", I.wifi], sound: ["Sound", I.sound] };
const T = {
  free: { c: "#34C48A", bg: "rgba(52,196,138,.16)", bd: "rgba(52,196,138,.48)", l: "Tersedia" },
  booked: { c: "#E8A33D", bg: "rgba(232,163,61,.16)", bd: "rgba(232,163,61,.48)", l: "Dipesan" },
  busy: { c: "#E5484D", bg: "rgba(229,72,77,.18)", bd: "rgba(229,72,77,.55)", l: "Terisi" },
  past: { c: "#6E7C90", bg: "rgba(110,124,144,.12)", bd: "rgba(110,124,144,.3)", l: "Selesai" },
};
const ME = { nama: "Dr. Ayu Lestari", inisial: "AL", prodi: "Teknik Informatika" };

/* ═══ app ═══════════════════════════════════════════════ */
export default function App() {
  const now = useMemo(() => { const d = new Date(); return Math.min(D1 - 20, Math.max(D0, d.getHours() * 60 + d.getMinutes())); }, []);
  const days = useMemo(() => {
    const t = new Date(); t.setHours(0, 0, 0, 0);
    return Array.from({ length: 7 }, (_, i) => { const d = new Date(t); d.setDate(t.getDate() + i);
      return { key: d.toISOString().slice(0, 10), dow: d.getDay(), dnum: d.getDate(), lbl: HARI[d.getDay()] }; });
  }, []);

  const [tab, setTab] = useState("peta");
  const [di, setDi] = useState(0);
  const [fi, setFi] = useState(0);
  const [cursor, setCursor] = useState(now);
  const [q, setQ] = useState("");
  const [facs, setFacs] = useState([]);
  const [sel, setSel] = useState(null);
  const [mine, setMine] = useState([]);
  const [intro, setIntro] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 4000); return () => clearTimeout(t); }, [toast]);

  const day = days[di], today = di === 0;

  /* schedules + live occupancy */
  const data = useMemo(() => {
    const out = {};
    ALL.forEach((r) => {
      const own = mine.filter((b) => b.roomId === r.id && b.dateKey === day.key && b.status !== "cancelled");
      const sessions = [...gen(r.id, day.key, day.dow), ...own].sort((a, b) => a.start - b.start);
      let occ = null;
      const myLive = own.find((b) => b.checkedIn && now >= b.start - 10 && now < b.end);
      if (myLive) occ = { start: Math.min(myLive.start, now), end: myLive.end, kind: myLive.kind === "walkin" ? "saya-walkin" : "saya", ref: myLive };
      else if (today) {
        const live = sessions.find((s) => now >= s.start && now < s.end && !s.mine);
        if (live && rnd(r.id + day.key + "ci") < 0.6) occ = { start: live.start, end: live.end, kind: "jadwal", ref: live };
        else if (!live && rnd(r.id + day.key + "w") < 0.11) occ = { start: now - 25, end: now + 40, kind: "tanpa-jadwal" };
      }
      out[r.id] = { sessions, occ };
    });
    return out;
  }, [day.key, day.dow, today, now, mine]);

  const statusAt = (rid, t) => {
    const d = data[rid]; if (!d) return "free";
    if (d.occ && t >= d.occ.start && t < d.occ.end) return "busy";
    const s = d.sessions.find((x) => t >= x.start && t < x.end);
    if (!s) return "free";
    if (today && s.end <= now) return "past";
    return "booked";
  };
  const isFree = (rid, t) => { const s = statusAt(rid, t); return s === "free" || s === "past"; };

  const matches = (r) => {
    if (facs.length && !facs.every((f) => f === "big" ? r.cap >= 40 : f === "now" ? isFree(r.id, cursor) : r.fac.includes(f))) return false;
    if (!q.trim()) return true;
    const t = q.toLowerCase();
    return (r.code + " " + r.name + " " + r.kind + " " + FLOORS[r.fl].label).toLowerCase().includes(t);
  };

  const floorRooms = FLOORS[fi].rooms;
  const counts = useMemo(() => {
    const c = { free: 0, booked: 0, busy: 0 };
    floorRooms.forEach((r) => { if (r.kind === "svc") return; const s = statusAt(r.id, cursor); c[s === "past" ? "free" : s]++; });
    return c;
  }, [fi, cursor, data]);

  const ribbon = useMemo(() => Array.from({ length: 28 }, (_, i) => {
    const t = D0 + i * 30;
    const n = floorRooms.filter((r) => r.kind !== "svc" && isFree(r.id, t)).length;
    return { t, n, tot: floorRooms.filter((r) => r.kind !== "svc").length };
  }), [fi, data]);

  const upcoming = mine.filter((b) => b.status !== "cancelled" && (b.dateKey > days[0].key || (b.dateKey === days[0].key && b.end > now)));

  const say = (msg, action) => setToast({ msg, action });

  const book = (roomId, b) => {
    setMine((p) => [...p, { id: uid(), dateKey: day.key, roomId, dosen: ME.nama, mine: true, status: "pending", kind: "booking", checkedIn: false, ...b }]);
    say(`Booking diajukan — ${roomId}, ${fmt(b.start)}–${fmt(b.end)}`);
  };
  const walkIn = (roomId, mins) => {
    const b = { id: uid(), dateKey: days[0].key, roomId, start: now, end: Math.min(D1, now + mins), mk: "Pemakaian langsung", kelas: "—", dosen: ME.nama, mine: true, status: "approved", kind: "walkin", checkedIn: true };
    setMine((p) => [...p, b]); setDi(0); setCursor(now);
    say(`Anda masuk ${roomId} — ruang ditandai terisi sampai ${fmt(b.end)}`);
  };
  const setCheck = (id, v) => {
    setMine((p) => p.map((b) => b.id === id ? { ...b, checkedIn: v } : b));
    say(v ? "Check-in tercatat. Ruang ditandai terisi." : "Selesai. Ruang kembali tersedia.");
  };
  const cancel = (id) => {
    const snap = mine; setMine((p) => p.map((b) => b.id === id ? { ...b, status: "cancelled" } : b));
    say("Booking dibatalkan.", { label: "Urungkan", fn: () => { setMine(snap); setToast(null); } });
  };

  const selRoom = sel ? findRoom(sel) : null;

  return (
    <div className="ru">
      <style>{CSS}</style>

      <div className="wrap">
        <div className="top">
          <div className="brand">
            <h1 className="disp">Ruang UNRI <i /></h1>
            <small className="mono">Gedung Kuliah Bersama · Panam</small>
          </div>
          <div className="avatar" title={ME.nama}>{ME.inisial}</div>
        </div>
        <div className="rule" />

        <div className={selRoom ? "cols" : ""}>
          <div>
            {tab === "peta" && (
              <>
                <DateStrip days={days} di={di} setDi={setDi} />
                {intro && (
                  <div className="intro">
                    <button className="close" onClick={() => setIntro(false)} aria-label="Tutup"><I.x w={17} /></button>
                    <h4>Cara membaca peta</h4>
                    <ul>
                      <li><i style={{ background: "var(--free)" }} /><span><b>Hijau</b> — kosong di jam yang dipilih. Bisa langsung diajukan.</span></li>
                      <li><i style={{ background: "var(--booked)" }} /><span><b>Kuning</b> — sudah dipesan untuk jam itu.</span></li>
                      <li><i style={{ background: "var(--busy)" }} /><span><b>Merah</b> — ada dosen di dalam sekarang, terjadwal maupun tidak.</span></li>
                    </ul>
                  </div>
                )}
                <div className="row">
                  <div className="seg" role="tablist" aria-label="Lantai">
                    {FLOORS.map((f, i) => <button key={f.short} role="tab" aria-selected={i === fi} className={i === fi ? "on" : ""} onClick={() => setFi(i)}>{f.short}</button>)}
                  </div>
                  <span style={{ fontSize: 12, color: "var(--muted)", fontWeight: 700 }}>{FLOORS[fi].label}</span>
                </div>

                <div className="mapwrap">
                  <div className="plate" style={{ aspectRatio: `${VW} / ${VH}` }}>
                    <div className="corr" style={{ left: "2%", width: "96%", top: `${(50 / VH) * 100}%`, height: `${(10 / VH) * 100}%` }}>
                      <span>Koridor</span>
                    </div>
                    {floorRooms.map((r) => {
                      const pos = { left: `${(r.x / VW) * 100}%`, top: `${(r.y / VH) * 100}%`, width: `${(r.w / VW) * 100}%`, height: `${(r.h / VH) * 100}%` };
                      if (r.kind === "svc") return <div key={r.id} className="rm svc" style={pos}>{r.code}</div>;
                      const st = statusAt(r.id, cursor), t = T[st], on = matches(r);
                      const hasMine = data[r.id].sessions.some((s) => s.mine);
                      return (
                        <button key={r.id} className={`rm ${st}${on ? "" : " dim"}${sel === r.id ? " sel" : ""}`}
                          style={{ ...pos, background: t.bg, border: `1px solid ${t.bd}`, color: t.c }}
                          onClick={() => setSel(r.id)} aria-label={`${r.code}, ${r.name}, ${t.l}, ${r.cap} kursi`}>
                          {hasMine && <i className="dot-mine" />}
                          <div>
                            <div className="hd"><Glyph s={st} /><span className="code mono">{r.short}</span></div>
                            <div className="nm">{r.name}</div>
                          </div>
                          <div className="cap mono">{r.cap} kursi</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="legend">
                  <span className="lg"><i style={{ background: "var(--free)" }} /><b>{counts.free}</b> tersedia</span>
                  <span className="lg"><i style={{ background: "var(--booked)" }} /><b>{counts.booked}</b> dipesan</span>
                  <span className="lg"><i style={{ background: "var(--busy)" }} /><b>{counts.busy}</b> terisi</span>
                </div>
                {!today && <p className="pad" style={{ fontSize: 11.5, color: "var(--faint)", marginTop: 10, fontWeight: 600 }}>
                  Status terisi hanya berlaku hari ini — hari lain menampilkan jadwal saja.</p>}
                <div style={{ height: 118 }} />
              </>
            )}

            {tab === "cari" && (
              <SearchTab {...{ q, setQ, facs, setFacs, matches, statusAt, cursor, data, setSel, days, di, setDi, now, today }} />
            )}

            {tab === "booking" && (
              <BookingsTab {...{ mine, days, now, setSel, cancel, setCheck, setTab }} />
            )}
          </div>

          {selRoom && <Sheet key={selRoom.id} room={selRoom} d={data[selRoom.id]} cursor={cursor} today={today} now={now}
            dow={day.dow} onClose={() => setSel(null)} onBook={book} onWalkIn={walkIn} onCheck={setCheck}
            statusAt={statusAt} isFree={isFree} jump={(id) => setSel(id)} />}
        </div>
      </div>

      {selRoom && <div className="scrim" onClick={() => setSel(null)} />}

      {tab === "peta" && (
        <div className="scrub">
          <div className="scrub-in">
            <div className="st">
              <div className="bigtime mono">{fmt(cursor)}
                <em>{today && Math.abs(cursor - now) < 6 ? "sekarang" : `${day.lbl} ${day.dnum}`}</em>
              </div>
              <button className={"nowbtn" + (today && Math.abs(cursor - now) < 6 ? " off" : "")}
                onClick={() => { setDi(0); setCursor(now); }}>Sekarang</button>
            </div>
            <div className="ribbon" aria-hidden="true">
              {ribbon.map((b, i) => {
                const active = cursor >= b.t && cursor < b.t + 30;
                return <i key={i} style={{ height: `${Math.max(8, (b.n / b.tot) * 100)}%`, background: active ? "var(--bone)" : b.n === 0 ? "rgba(229,72,77,.45)" : "rgba(52,196,138,.4)" }} />;
              })}
            </div>
            <input type="range" min={D0} max={D1} step={10} value={cursor} onChange={(e) => setCursor(+e.target.value)} aria-label="Geser waktu" />
            <div className="ticks mono"><span>07.00</span><span>10.30</span><span>14.00</span><span>17.30</span><span>21.00</span></div>
          </div>
        </div>
      )}

      <nav className="nav" aria-label="Navigasi utama">
        <div className="nav-in">
          {[["peta", "Peta", I.map], ["cari", "Cari", I.search], ["booking", "Booking saya", I.cal]].map(([k, l, Ic]) => (
            <button key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)} aria-current={tab === k}>
              <Ic w={21} />{l}
              {k === "booking" && upcoming.length > 0 && <span className="badge">{upcoming.length}</span>}
            </button>
          ))}
        </div>
      </nav>

      {toast && (
        <div className="toast" role="status">
          <span>{toast.msg}</span>
          {toast.action && <button onClick={toast.action.fn}>{toast.action.label}</button>}
        </div>
      )}
    </div>
  );
}

/* ── shared bits ───────────────────────────────────────── */
function Glyph({ s }) {
  const c = { free: <path d="M3 8.5 6.4 12 13 4.5" />, booked: <><circle cx="8" cy="8" r="6" /><path d="M8 4.6V8l2.4 1.6" /></>, busy: <><circle cx="8" cy="5" r="2.6" /><path d="M2.8 14c.5-3 2.6-4.6 5.2-4.6S12.7 11 13.2 14" /></>, past: <path d="M3 8h10" /> }[s];
  return <svg viewBox="0 0 16 16" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flex: "0 0 auto" }}>{c}</svg>;
}

function DateStrip({ days, di, setDi }) {
  return (
    <nav className="dates" aria-label="Pilih tanggal">
      {days.map((d, i) => (
        <button key={d.key} className={"dchip" + (i === di ? " on" : "") + (d.dow === 0 ? " wknd" : "")}
          onClick={() => setDi(i)} aria-pressed={i === di}>
          <span>{i === 0 ? "Hari ini" : i === 1 ? "Besok" : d.lbl}</span><b className="mono">{d.dnum}</b>
        </button>
      ))}
    </nav>
  );
}

function RoomCard({ r, st, line, meta, onClick }) {
  const t = T[st];
  return (
    <button className="card" onClick={onClick}>
      <i className="bar" style={{ background: t.c }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <h3>{r.code} <span style={{ color: "var(--faint)", fontWeight: 600, fontSize: 12 }}>· {r.name}</span></h3>
        <p className="sub">{line}</p>
        <p className="meta mono">{meta}</p>
      </div>
      <span className="pill" style={{ background: t.bg, color: t.c, alignSelf: "flex-start" }}>{t.l}</span>
    </button>
  );
}

/* ── Cari ──────────────────────────────────────────────── */
function SearchTab({ q, setQ, facs, setFacs, matches, statusAt, cursor, data, setSel, days, di, setDi, now, today }) {
  const toggle = (f) => setFacs((p) => p.includes(f) ? p.filter((x) => x !== f) : [...p, f]);
  const res = ALL.filter(matches);
  const rank = { free: 0, past: 0, booked: 1, busy: 2 };
  res.sort((a, b) => rank[statusAt(a.id, cursor)] - rank[statusAt(b.id, cursor)] || a.code.localeCompare(b.code));
  const nextBusy = (r) => { const nx = data[r.id].sessions.find((s) => s.start > cursor); return nx ? `Kosong sampai ${fmt(nx.start)}` : "Kosong sisa hari"; };

  return (
    <>
      <DateStrip days={days} di={di} setDi={setDi} />
      <div className="search">
        <I.search w={17} style={{ color: "var(--faint)", flex: "0 0 auto" }} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari ruang, lab, atau aula" autoComplete="off" />
        {q && <button onClick={() => setQ("")} aria-label="Hapus"><I.x w={17} style={{ color: "var(--faint)" }} /></button>}
      </div>
      <div className="chips">
        {[["now", "Kosong sekarang"], ["ac", "AC"], ["proj", "Proyektor"], ["sound", "Sound"], ["big", "≥ 40 kursi"]].map(([k, l]) => (
          <button key={k} className={"chip" + (facs.includes(k) ? " on" : "")} onClick={() => toggle(k)} aria-pressed={facs.includes(k)}>{l}</button>
        ))}
      </div>
      <div className="grp">{res.length} ruang · jam {fmt(cursor)}</div>
      {res.length === 0 ? (
        <div className="empty">
          <p>Tidak ada ruang yang cocok pada jam ini. Longgarkan filter atau geser waktu di tab Peta.</p>
          <button className="ghostbtn" onClick={() => { setQ(""); setFacs([]); }}>Hapus semua filter</button>
        </div>
      ) : (
        <div className="list">
          {res.map((r) => {
            const st = statusAt(r.id, cursor);
            const cur = data[r.id].sessions.find((s) => cursor >= s.start && cursor < s.end);
            const occ = data[r.id].occ;
            const line = st === "busy"
              ? (occ?.kind === "tanpa-jadwal" ? "Dipakai tanpa jadwal" : occ?.kind?.startsWith("saya") ? "Anda sedang memakai ruang ini" : `${cur?.mk || "Kelas berlangsung"} · ${cur?.dosen || ""}`)
              : st === "booked" ? `${cur.mk} · ${cur.kelas}${cur.status === "pending" ? " · menunggu persetujuan" : ""}`
                : nextBusy(r);
            return <RoomCard key={r.id} r={r} st={st} line={line}
              meta={`${FLOORS[r.fl].label} · ${r.cap} kursi · ${r.fac.map((f) => FAC[f][0]).join(" · ")}`}
              onClick={() => setSel(r.id)} />;
          })}
        </div>
      )}
      <div style={{ height: 24 }} />
    </>
  );
}

/* ── Booking saya ──────────────────────────────────────── */
function BookingsTab({ mine, days, now, setSel, cancel, setCheck, setTab }) {
  const todayKey = days[0].key;
  const live = mine.filter((b) => b.status !== "cancelled" && b.dateKey === todayKey && now >= b.start - 15 && now < b.end);
  const next = mine.filter((b) => b.status !== "cancelled" && !live.includes(b) && (b.dateKey > todayKey || (b.dateKey === todayKey && b.start > now))).sort((a, b) => (a.dateKey + a.start).localeCompare(b.dateKey + b.start));
  const done = mine.filter((b) => b.status === "cancelled" || (b.dateKey < todayKey || (b.dateKey === todayKey && b.end <= now)));

  const dayName = (k) => { const d = days.find((x) => x.key === k); return d ? (d.key === todayKey ? "Hari ini" : `${d.lbl} ${d.dnum}`) : k; };

  if (!mine.length) return (
    <div className="empty" style={{ marginTop: 60 }}>
      <div style={{ display: "grid", placeItems: "center", marginBottom: 14, color: "var(--faint)" }}><I.cal w={30} /></div>
      <p>Belum ada booking. Cari ruang kosong di peta, lalu ajukan pemakaian — tercatat langsung di sini.</p>
      <button className="ghostbtn" onClick={() => setTab("cari")}>Cari ruang kosong</button>
    </div>
  );

  const Row = ({ b, mode }) => {
    const r = findRoom(b.roomId);
    const st = b.status === "cancelled" ? "past" : b.checkedIn ? "busy" : b.status === "pending" ? "booked" : "free";
    return (
      <div className="card" style={{ display: "block" }}>
        <div style={{ display: "flex", gap: 12 }}>
          <i className="bar" style={{ background: T[st].c }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3>{b.roomId} <span style={{ color: "var(--faint)", fontWeight: 600, fontSize: 12 }}>· {r?.name}</span></h3>
            <p className="sub">{b.mk}{b.kelas !== "—" ? ` · ${b.kelas}` : ""}</p>
            <p className="meta mono">{dayName(b.dateKey)} · {fmt(b.start)}–{fmt(b.end)} · {FLOORS[r?.fl]?.label}</p>
          </div>
          <span className="pill" style={{ background: T[st].bg, color: T[st].c, alignSelf: "flex-start" }}>
            {b.status === "cancelled" ? "Dibatalkan" : b.checkedIn ? "Sedang dipakai" : b.status === "pending" ? "Menunggu" : "Disetujui"}
          </span>
        </div>
        {mode !== "done" && (
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            {mode === "live" && (b.checkedIn
              ? <button className="cta red" style={{ height: 44, fontSize: 13.5 }} onClick={() => setCheck(b.id, false)}>Selesai pakai</button>
              : <button className="cta" style={{ height: 44, fontSize: 13.5 }} onClick={() => setCheck(b.id, true)}><I.door w={17} /> Check-in</button>)}
            <button className="cta line" style={{ height: 44, fontSize: 13.5 }} onClick={() => setSel(b.roomId)}>Lihat ruang</button>
            {mode === "next" && <button className="cta line" style={{ height: 44, fontSize: 13.5, color: "var(--busy)", borderColor: "rgba(229,72,77,.4)" }} onClick={() => cancel(b.id)}>Batalkan</button>}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {live.length > 0 && <><div className="grp">Berlangsung</div><div className="list">{live.map((b) => <Row key={b.id} b={b} mode="live" />)}</div></>}
      {next.length > 0 && <><div className="grp">Akan datang</div><div className="list">{next.map((b) => <Row key={b.id} b={b} mode="next" />)}</div></>}
      {done.length > 0 && <><div className="grp">Riwayat</div><div className="list">{done.map((b) => <Row key={b.id} b={b} mode="done" />)}</div></>}
      <div style={{ height: 30 }} />
    </>
  );
}

/* ── room sheet ────────────────────────────────────────── */
function Sheet({ room, d, cursor, today, now, dow, onClose, onBook, onWalkIn, onCheck, statusAt, isFree, jump }) {
  const [mode, setMode] = useState(null);       // null | 'book' | 'walkin'
  const [sesi, setSesi] = useState(null);
  const [custom, setCustom] = useState(false);
  const [start, setStart] = useState(810);
  const [end, setEnd] = useState(910);
  const [mk, setMk] = useState("");
  const [kelas, setKelas] = useState("");
  const [err, setErr] = useState("");
  const ref = useRef(null);
  useEffect(() => { ref.current?.scrollTo({ top: 0 }); }, [room.id]);

  const st = statusAt(room.id, cursor), t = T[st];
  const cur = d.sessions.find((s) => cursor >= s.start && cursor < s.end);
  const myLive = d.sessions.find((s) => s.mine && s.status !== "cancelled" && today && now >= s.start - 15 && now < s.end);
  const clash = (a, b) => d.sessions.find((s) => a < s.end && b > s.start);
  const pct = (m) => ((m - D0) / (D1 - D0)) * 100;
  const opts = []; for (let m = D0; m <= D1; m += 10) opts.push(m);

  const alts = ALL.filter((r) => r.fl === room.fl && r.id !== room.id && isFree(r.id, cursor) && r.cap >= room.cap * 0.7).slice(0, 3);

  const submit = () => {
    const s = custom ? start : sesi?.start, e = custom ? end : sesi?.end;
    if (s == null) return setErr("Pilih sesi dulu.");
    if (e <= s) return setErr("Jam selesai harus setelah jam mulai.");
    if (e - s < 30) return setErr("Durasi minimal 30 menit.");
    if (!mk.trim()) return setErr("Isi mata kuliah supaya bagian akademik bisa memverifikasi.");
    const c = clash(s, e);
    if (c) return setErr(`Bentrok dengan ${c.mk} (${fmt(c.start)}–${fmt(c.end)}).`);
    onBook(room.id, { start: s, end: e, mk: mk.trim(), kelas: kelas.trim() || "—" });
    onClose();
  };

  return (
    <aside className="sheet" ref={ref} aria-label={`Detail ${room.code}`}>
      <div className="grab" />
      <div className="sh">
        <div className="sh-hd">
          <div>
            <h2 className="disp">{room.code}</h2>
            <p>{room.name} · {room.kind} · {FLOORS[room.fl].label}</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span className="pill" style={{ background: t.bg, color: t.c }}>{t.l}</span>
            <button onClick={onClose} aria-label="Tutup"><I.x w={20} style={{ color: "var(--muted)" }} /></button>
          </div>
        </div>

        {st === "busy" && (
          <div className="banner" style={{ background: "rgba(229,72,77,.12)", color: "#F2A0A2", border: "1px solid rgba(229,72,77,.3)" }}>
            {d.occ.kind === "tanpa-jadwal" ? `Ada yang memakai ruang ini tanpa jadwal sejak ${fmt(d.occ.start)}.`
              : d.occ.kind.startsWith("saya") ? `Anda tercatat berada di ruang ini sampai ${fmt(d.occ.end)}.`
                : `Kelas sedang berlangsung — ${cur?.mk}, ${cur?.dosen}, sampai ${fmt(d.occ.end)}.`}
          </div>
        )}

        {myLive && (
          <div style={{ marginTop: 14 }}>
            {myLive.checkedIn
              ? <button className="cta red" onClick={() => onCheck(myLive.id, false)}>Selesai pakai</button>
              : <button className="cta" onClick={() => onCheck(myLive.id, true)}><I.door w={18} /> Check-in — booking Anda</button>}
            <p className="hint">Jadwal Anda {fmt(myLive.start)}–{fmt(myLive.end)}. Check-in menandai ruang terisi bagi dosen lain.</p>
          </div>
        )}

        {!myLive && st === "free" && today && Math.abs(cursor - now) < 20 && (
          <div style={{ marginTop: 14 }}>
            {mode === "walkin" ? (
              <>
                <div className="sec" style={{ margin: "0 0 9px" }}>Pakai berapa lama?</div>
                <div className="slots">
                  {[30, 60, 90, 120].map((m) => (
                    <button key={m} className="slot" onClick={() => { onWalkIn(room.id, m); onClose(); }}>
                      <b>{m} menit</b><span className="mono">sampai {fmt(Math.min(D1, now + m))}</span>
                    </button>
                  ))}
                </div>
                <button className="cta line" style={{ height: 44, marginTop: 9 }} onClick={() => setMode(null)}>Batal</button>
              </>
            ) : (
              <button className="cta line" onClick={() => setMode("walkin")}><I.bolt w={17} /> Saya pakai sekarang</button>
            )}
            {mode !== "walkin" && <p className="hint">Untuk pemakaian mendadak tanpa booking. Ruang langsung ditandai merah.</p>}
          </div>
        )}

        <div className="sec">Fasilitas</div>
        <div className="facs">
          <div className="fac"><I.seat w={17} style={{ color: "var(--muted)" }} /><b className="mono">{room.cap}</b><span>Kursi</span></div>
          {Object.entries(FAC).map(([k, [label, Ic]]) => {
            const on = room.fac.includes(k);
            return <div key={k} className={"fac" + (on ? "" : " off")}>
              <Ic w={17} style={{ color: on ? "var(--text)" : "var(--faint)" }} />
              <b style={{ fontSize: 12 }}>{on ? "Ada" : "Tidak ada"}</b><span>{label}</span></div>;
          })}
        </div>

        <div className="sec">Lini masa</div>
        <div className="tl">
          {d.sessions.map((s, i) => {
            const k = d.occ && s.start === d.occ.start && d.occ.kind !== "tanpa-jadwal" ? "busy" : today && s.end <= now ? "past" : "booked";
            return <div key={i} className="s" style={{ left: `${pct(s.start)}%`, width: `${pct(s.end) - pct(s.start)}%`, background: T[k].bg, color: T[k].c, borderLeft: `2px ${s.status === "pending" ? "dashed" : "solid"} ${T[k].c}` }}>{fmt(s.start)}</div>;
          })}
          {d.occ?.kind === "tanpa-jadwal" && <div className="s" style={{ left: `${pct(d.occ.start)}%`, width: `${pct(d.occ.end) - pct(d.occ.start)}%`, background: T.busy.bg, color: T.busy.c, borderLeft: `2px solid ${T.busy.c}` }} />}
          <div className="cur" style={{ left: `${pct(cursor)}%` }} />
        </div>
        <div className="tlx mono"><span>07.00</span><span>14.00</span><span>21.00</span></div>

        <div className="sec">Jadwal</div>
        {d.sessions.length === 0 ? (
          <div className="empty" style={{ margin: 0, padding: 18 }}>
            <p style={{ margin: 0 }}>{dow === 0 ? "Minggu — tidak ada perkuliahan." : "Belum ada jadwal. Kosong sepanjang hari."}</p>
          </div>
        ) : d.sessions.map((s, i) => (
          <div className="sess" key={i}>
            <div className="t mono">{fmt(s.start)}<br />{fmt(s.end)}</div>
            <div style={{ flex: 1 }}>
              <b>{s.mk}</b>
              <p>{s.dosen} · {s.kelas}{s.status === "pending" ? " · menunggu persetujuan" : ""}{s.mine ? " · booking Anda" : ""}</p>
            </div>
          </div>
        ))}

        {(st === "booked" || st === "busy") && alts.length > 0 && (
          <>
            <div className="sec">Kosong di lantai ini, jam {fmt(cursor)}</div>
            {alts.map((a) => (
              <button key={a.id} className="alt" onClick={() => jump(a.id)}>
                <i style={{ width: 8, height: 8, borderRadius: 3, background: "var(--free)", flex: "0 0 auto" }} />
                <div style={{ flex: 1 }}><b>{a.code}</b><p>{a.name} · {a.cap} kursi</p></div>
                <I.arrow w={16} style={{ color: "var(--faint)" }} />
              </button>
            ))}
          </>
        )}

        <div className="sec">Ajukan pemakaian</div>
        <div className="slots">
          {SESI.map((s) => {
            const c = clash(s.start, s.end);
            const on = !custom && sesi?.n === s.n;
            return (
              <button key={s.n} className={"slot" + (on ? " on" : "")} disabled={!!c}
                onClick={() => { setSesi(s); setCustom(false); setErr(""); }}>
                <b>Sesi {s.n}</b>
                <span className="mono">{c ? "Terpakai" : `${fmt(s.start)}–${fmt(s.end)}`}</span>
              </button>
            );
          })}
          <button className={"slot" + (custom ? " on" : "")} style={{ gridColumn: "span 2" }}
            onClick={() => { setCustom(true); setSesi(null); setErr(""); }}>
            <b>Atur jam sendiri</b><span className="mono">{custom ? `${fmt(start)}–${fmt(end)}` : "di luar sesi kuliah"}</span>
          </button>
        </div>

        <div className="form">
          {custom && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <label><span className="lb">Mulai</span>
                <select className="inp mono" value={start} onChange={(e) => setStart(+e.target.value)}>{opts.map((m) => <option key={m} value={m}>{fmt(m)}</option>)}</select></label>
              <label><span className="lb">Selesai</span>
                <select className="inp mono" value={end} onChange={(e) => setEnd(+e.target.value)}>{opts.map((m) => <option key={m} value={m}>{fmt(m)}</option>)}</select></label>
            </div>
          )}
          <label><span className="lb">Mata kuliah</span>
            <input className="inp" value={mk} onChange={(e) => { setMk(e.target.value); setErr(""); }} placeholder="mis. Basis Data Lanjut" /></label>
          <label><span className="lb">Kelas</span>
            <input className="inp" value={kelas} onChange={(e) => setKelas(e.target.value)} placeholder="mis. TI-4A" /></label>
          {err && <div className="err">{err}</div>}
          <button className="cta" onClick={submit} disabled={!sesi && !custom}>Ajukan booking</button>
          <p className="hint">Diteruskan ke bagian akademik. Sampai disetujui, jadwal Anda bergaris putus-putus dan ruang tetap bisa dilihat dosen lain.</p>
        </div>
      </div>
    </aside>
  );
}
