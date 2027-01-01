import type { ReactNode } from 'react';
import { pictureFor, type PictureId } from '../lib/pictures';

const INK = '#3f3560';
const SKIN = '#ffd9b8';
const PINK = '#ff8fb8';
const RED = '#ff6b6b';
const ORANGE = '#ff9f43';
const YELLOW = '#ffd95e';
const GREEN = '#5ccf7a';
const BLUE = '#5aa9ff';
const CHEEK = '#ffb3c9';
const BROWN = '#8a5a3a';

const ART: Record<PictureId, ReactNode> = {
  woman: (
    <>
      <circle cx="32" cy="30" r="19" fill="#6b4a3a" />
      <path d="M13 46c2-8 9-11 19-11s17 3 19 11v8H13z" fill="#ff9ec4" />
      <circle cx="32" cy="30" r="13" fill={SKIN} />
      <path d="M19 27c2-8 8-12 13-12s11 4 13 12c-4-4-8-5-13-5s-9 1-13 5z" fill="#6b4a3a" />
      <circle cx="27" cy="31" r="1.8" fill={INK} />
      <circle cx="37" cy="31" r="1.8" fill={INK} />
      <circle cx="23.5" cy="35" r="2.2" fill={CHEEK} opacity="0.8" />
      <circle cx="40.5" cy="35" r="2.2" fill={CHEEK} opacity="0.8" />
      <path d="M29 36c2 2 4 2 6 0" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
  mother: (
    <>
      <circle cx="32" cy="13" r="8" fill="#6b4a3a" />
      <path d="M13 47c2-8 9-12 19-12s17 4 19 12v7H13z" fill="#b58cff" />
      <circle cx="32" cy="30" r="13" fill={SKIN} />
      <path d="M19 28c1-9 7-13 13-13s12 4 13 13c-4-5-8-6-13-6s-9 1-13 6z" fill="#6b4a3a" />
      <circle cx="27" cy="31" r="1.8" fill={INK} />
      <circle cx="37" cy="31" r="1.8" fill={INK} />
      <path d="M29 36c2 2 4 2 6 0" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="23.5" cy="35" r="2.2" fill={CHEEK} opacity="0.8" />
      <circle cx="40.5" cy="35" r="2.2" fill={CHEEK} opacity="0.8" />
    </>
  ),
  grandma: (
    <>
      <circle cx="32" cy="12" r="7" fill="#cfc9dc" />
      <path d="M13 47c2-8 9-12 19-12s17 4 19 12v7H13z" fill="#8fdcb8" />
      <circle cx="32" cy="30" r="13" fill={SKIN} />
      <path d="M19 28c1-9 7-13 13-13s12 4 13 13c-4-5-8-6-13-6s-9 1-13 6z" fill="#cfc9dc" />
      <circle cx="27" cy="31" r="4.6" fill="none" stroke={INK} strokeWidth="1.6" />
      <circle cx="37" cy="31" r="4.6" fill="none" stroke={INK} strokeWidth="1.6" />
      <path d="M31.6 31h0.8M22.4 30l-4-1M41.6 30l4-1" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M29 37c2 2 4 2 6 0" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="22" cy="36" r="2" fill={CHEEK} opacity="0.7" />
      <circle cx="42" cy="36" r="2" fill={CHEEK} opacity="0.7" />
    </>
  ),
  man: (
    <>
      <path d="M14 46c2-8 9-11 18-11s16 3 18 11v8H14z" fill={BLUE} />
      <circle cx="32" cy="28" r="13" fill={SKIN} />
      <path d="M19 25c1-8 7-12 13-12 7 0 12 4 13 12-3-4-5-6-9-4-3-2-7-2-10 1-2 2-4 3-7 3z" fill="#5a4033" />
      <circle cx="27" cy="30" r="1.8" fill={INK} />
      <circle cx="37" cy="30" r="1.8" fill={INK} />
      <path d="M29 35c2 2 4 2 6 0" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="23.5" cy="34" r="2.2" fill={CHEEK} opacity="0.8" />
      <circle cx="40.5" cy="34" r="2.2" fill={CHEEK} opacity="0.8" />
    </>
  ),
  brother: (
    <>
      <path d="M14 47c2-8 9-12 18-12s16 4 18 12v7H14z" fill="#5aa9ff" />
      <circle cx="32" cy="29" r="14" fill={SKIN} />
      <path d="M18 26c1-9 7-14 14-14s13 5 14 14c-4-5-8-7-14-7s-10 2-14 7z" fill="#5a4033" />
      <path d="M17 21c3-8 10-12 15-12s12 4 15 12c-4-2-8-4-15-4s-11 2-15 4z" fill="#ff6b6b" />
      <path d="M45 20l8 2-8 4z" fill="#e04b4b" />
      <circle cx="26" cy="31" r="2" fill={INK} />
      <circle cx="38" cy="31" r="2" fill={INK} />
      <path d="M28 37c2.5 2.4 5.5 2.4 8 0" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="22" cy="35" r="2.2" fill={CHEEK} opacity="0.8" />
      <circle cx="42" cy="35" r="2.2" fill={CHEEK} opacity="0.8" />
    </>
  ),
  child: (
    <>
      <path d="M16 46c2-8 8-11 16-11s14 3 16 11v8H16z" fill={YELLOW} />
      <circle cx="32" cy="29" r="14" fill={SKIN} />
      <path d="M18 27c2-10 9-15 14-15s12 5 14 15c-3-5-7-7-11-5-3-2-6-2-9 0-3 2-5 3-8 5z" fill="#5a4033" />
      <circle cx="26" cy="31" r="2" fill={INK} />
      <circle cx="38" cy="31" r="2" fill={INK} />
      <path d="M28 37c2.5 2.4 5.5 2.4 8 0" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="22" cy="35" r="2.4" fill={CHEEK} opacity="0.8" />
      <circle cx="42" cy="35" r="2.4" fill={CHEEK} opacity="0.8" />
    </>
  ),
  younger: (
    <>
      <path d="M18 48c2-7 7-10 14-10s12 3 14 10v6H18z" fill={GREEN} />
      <circle cx="32" cy="34" r="12" fill={SKIN} />
      <path d="M21 32c2-8 7-11 11-11s9 3 11 11c-2-4-4-5-7-4-2-1-4-1-6 0-2 2-5 2-9 4z" fill="#6b4a3a" />
      <circle cx="27" cy="35" r="2" fill={INK} />
      <circle cx="37" cy="35" r="2" fill={INK} />
      <circle cx="32" cy="40" r="2.2" fill={PINK} />
      <circle cx="23" cy="38" r="2" fill={CHEEK} opacity="0.8" />
      <circle cx="41" cy="38" r="2" fill={CHEEK} opacity="0.8" />
    </>
  ),
  you: (
    <>
      <path d="M10 47c1-6 6-9 12-9s11 3 12 9v5H10z" fill={BLUE} />
      <rect x="20" y="24" width="25" height="24" rx="11" fill={SKIN} />
      <rect x="38" y="10" width="9" height="29" rx="4.5" fill={SKIN} />
      <rect x="17" y="30" width="9" height="17" rx="4.5" fill={SKIN} transform="rotate(-28 21 38)" />
      <rect x="27" y="22" width="9" height="14" rx="4.5" fill={SKIN} />
      <rect x="27" y="39" width="16" height="9" rx="4.5" fill={SKIN} />
      <circle cx="42.5" cy="14" r="2" fill={PINK} />
      <path d="M48 18l3-3M48 24l4 0" stroke={ORANGE} strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  person: (
    <>
      <path d="M16 47c2-8 8-12 16-12s14 4 16 12v7H16z" fill="#5ccf9a" />
      <circle cx="32" cy="29" r="13" fill={SKIN} />
      <path d="M20 25c2-8 7-11 12-11s10 3 12 11c-3-4-7-6-12-6s-9 2-12 6z" fill="#3f2f2a" />
      <circle cx="27" cy="31" r="1.8" fill={INK} />
      <circle cx="37" cy="31" r="1.8" fill={INK} />
      <path d="M29 36c2 2 4 2 6 0" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
  head: (
    <>
      <circle cx="32" cy="34" r="18" fill={SKIN} />
      <path d="M14 32c2-13 10-18 18-18s16 5 18 18c-4-7-9-10-18-10s-14 3-18 10z" fill="#5a4033" />
      <circle cx="16" cy="36" r="4" fill={SKIN} />
      <circle cx="48" cy="36" r="4" fill={SKIN} />
      <circle cx="26" cy="35" r="2" fill={INK} />
      <circle cx="38" cy="35" r="2" fill={INK} />
      <path d="M28 41c2.5 2.2 5.5 2.2 8 0" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="21" cy="40" r="2.2" fill={CHEEK} opacity="0.8" />
      <circle cx="43" cy="40" r="2.2" fill={CHEEK} opacity="0.8" />
    </>
  ),
  angry: (
    <>
      <circle cx="32" cy="32" r="21" fill="#ff8a7a" />
      <path d="M20 24l9 5M44 24l-9 5" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <circle cx="25" cy="33" r="2" fill={INK} />
      <circle cx="39" cy="33" r="2" fill={INK} />
      <path d="M25 43c4-4 10-4 14 0" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M13 15c-3-3-2-7 2-8M51 15c3-3 2-7-2-8" fill="none" stroke="#ffb3a3" strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),
  goose: (
    <>
      <ellipse cx="29" cy="40" rx="18" ry="12" fill="#f6f9ff" />
      <path d="M41 35c3-9 4-18 10-21 4-2 8 1 8 5s-3 6-6 6c-2 5-2 9-4 13z" fill="#f6f9ff" />
      <circle cx="53" cy="20" r="6" fill="#f6f9ff" />
      <path d="M57 20l6 2-6 2z" fill={ORANGE} />
      <circle cx="54" cy="18.5" r="1.4" fill={INK} />
      <path d="M18 38c5-3 12-2 15 2-5 3-11 3-15-2z" fill="#dce9ff" />
      <path d="M24 52v4M36 52v4" stroke={ORANGE} strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),
  swan: (
    <>
      {/* water ripples */}
      <path d="M6 55c5-2 10-2 15 0M34 56c5-2 10-2 16 0" fill="none" stroke="#8fd0f0" strokeWidth="2.4" strokeLinecap="round" />
      {/* graceful body with upturned tail */}
      <path d="M9 43c0-8 9-14 21-13 8 0 14 4 15 10 0 5-5 8-13 9-10 1-21 0-23-6z" fill="#ffffff" />
      <path d="M11 39c-4-3-7-3-9-1 3 1 5 3 6 6z" fill="#ffffff" />
      {/* layered wing */}
      <path d="M14 37c5-5 15-7 25-3 4 2 2 6-4 8-7 2-16 1-21-3z" fill="#e8f1ff" />
      <path d="M18 39c5 2 11 2 17-1M21 36c4 2 8 2 13 0" fill="none" stroke="#bcd2f2" strokeWidth="1.8" strokeLinecap="round" />
      {/* long S-curved neck */}
      <path d="M37 38c1-8-4-12-3-19 1-6 8-8 12-4" fill="none" stroke="#ffffff" strokeWidth="8.5" strokeLinecap="round" />
      <path d="M37 37c1-7-3-11-2-17 1-5 6-7 10-4" fill="none" stroke="#eef5ff" strokeWidth="3" strokeLinecap="round" />
      {/* head, beak and eye */}
      <circle cx="47" cy="17" r="6" fill="#ffffff" />
      <path d="M52 16l8 3-8 3z" fill={ORANGE} />
      <circle cx="49" cy="15.5" r="1.5" fill={INK} />
      <circle cx="49.5" cy="15" r="0.5" fill="#ffffff" />
      <circle cx="45" cy="20" r="1.8" fill={CHEEK} opacity="0.8" />
    </>
  ),
  turtle: (
    <>
      <path d="M16 47v5M26 48v5M36 47v5M44 45v5" stroke="#6cc67e" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="30" cy="35" rx="20" ry="14" fill="#78d18b" />
      <ellipse cx="30" cy="33" rx="13" ry="9" fill="#a4e6ad" />
      <path d="M30 24v18M18 33h24" stroke="#4fb565" strokeWidth="2" strokeLinecap="round" />
      <circle cx="50" cy="36" r="7" fill="#8bdc9a" />
      <circle cx="52.5" cy="34.5" r="1.6" fill={INK} />
      <path d="M54 39c2 0 3 1 3 2" fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
  fish: (
    <>
      <g className="ill-tail">
        <path d="M44 32l15-11-3 11 3 11z" fill="#ff8a5c" />
      </g>
      <ellipse cx="28" cy="32" rx="17" ry="12" fill="#ff9f6b" />
      <path d="M28 20c5 4 6 8 5 12-4-2-7-6-5-12z" fill="#ffbe8f" />
      <circle cx="20" cy="29" r="2" fill={INK} />
      <circle cx="19" cy="28.4" r="0.7" fill="#fff" />
      <path d="M12 34c2 1.5 4 1.5 6 0" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="48" cy="16" r="2.5" fill="#bfe8ff" />
      <circle cx="54" cy="10" r="1.5" fill="#bfe8ff" />
    </>
  ),
  rabbit: (
    <>
      <g className="ill-ear">
        <ellipse cx="24" cy="14" rx="5.5" ry="12" fill="#fff5f8" />
        <ellipse cx="24" cy="15" rx="2.6" ry="8" fill="#ffc2d8" />
      </g>
      <g className="ill-ear">
        <ellipse cx="40" cy="14" rx="5.5" ry="12" fill="#fff5f8" />
        <ellipse cx="40" cy="15" rx="2.6" ry="8" fill="#ffc2d8" />
      </g>
      <ellipse cx="32" cy="44" rx="16" ry="13" fill="#fff5f8" />
      <circle cx="32" cy="34" r="14" fill="#fff5f8" />
      <circle cx="26" cy="33" r="2" fill={INK} />
      <circle cx="38" cy="33" r="2" fill={INK} />
      <ellipse cx="32" cy="38" rx="2.4" ry="1.8" fill={PINK} />
      <path d="M28 41c2 2.5 6 2.5 8 0" fill="none" stroke={INK} strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="22" cy="38" r="2.2" fill={CHEEK} opacity="0.75" />
      <circle cx="42" cy="38" r="2.2" fill={CHEEK} opacity="0.75" />
    </>
  ),
  bird: (
    <>
      <path d="M14 30l-7-6 8 1z" fill="#4f95f0" />
      <ellipse cx="31" cy="34" rx="16" ry="13" fill="#74b9ff" />
      <g className="ill-wing">
        <ellipse cx="29" cy="36" rx="8" ry="6" fill="#a9d6ff" />
      </g>
      <circle cx="43" cy="24" r="9" fill="#8cc7ff" />
      <path d="M51 23l8 3-8 3z" fill={ORANGE} />
      <circle cx="45" cy="22" r="1.6" fill={INK} />
      <path d="M27 47l-3 6M36 47l2 6" stroke={ORANGE} strokeWidth="2.2" strokeLinecap="round" />
    </>
  ),
  dog: (
    <>
      <ellipse cx="17" cy="28" rx="6" ry="11" fill="#b87a4b" />
      <ellipse cx="47" cy="28" rx="6" ry="11" fill="#b87a4b" />
      <circle cx="32" cy="32" r="15" fill="#e2b07a" />
      <ellipse cx="32" cy="39" rx="9" ry="7" fill="#fff4e4" />
      <circle cx="26" cy="29" r="2" fill={INK} />
      <circle cx="38" cy="29" r="2" fill={INK} />
      <ellipse cx="32" cy="36" rx="3" ry="2.2" fill={INK} />
      <path d="M32 38v3M28 42c2.5 2 5.5 2 8 0" fill="none" stroke={INK} strokeWidth="1.7" strokeLinecap="round" />
      <ellipse cx="32" cy="46" rx="3.2" ry="2.6" fill="#ff9eb5" />
    </>
  ),
  chicken: (
    <>
      <path d="M22 18c1-5 5-6 8-3 2-4 6-4 8 0" fill={RED} />
      <ellipse cx="29" cy="38" rx="15" ry="12" fill="#fff5e8" />
      <g className="ill-wing">
        <ellipse cx="26" cy="39" rx="8" ry="6" fill="#ffe0b8" />
      </g>
      <circle cx="41" cy="25" r="9" fill="#fff5e8" />
      <path d="M49 24l7 3-7 2z" fill={ORANGE} />
      <circle cx="43" cy="23" r="1.6" fill={INK} />
      <path d="M28 50v5M37 50v5M24 55h6M33 55h6" stroke={ORANGE} strokeWidth="2.2" strokeLinecap="round" />
    </>
  ),
  pig: (
    <>
      <path d="M19 22l1-10 10 6zM45 22l-1-10-10 6z" fill="#ff9ec4" />
      <circle cx="32" cy="34" r="16" fill="#ffb3d1" />
      <ellipse cx="32" cy="39" rx="8" ry="6" fill="#ff8ab8" />
      <circle cx="29" cy="39" r="1.4" fill="#c2487a" />
      <circle cx="35" cy="39" r="1.4" fill="#c2487a" />
      <circle cx="25" cy="28" r="2" fill={INK} />
      <circle cx="39" cy="28" r="2" fill={INK} />
      <circle cx="20" cy="34" r="2.3" fill={CHEEK} opacity="0.7" />
      <circle cx="44" cy="34" r="2.3" fill={CHEEK} opacity="0.7" />
    </>
  ),
  lion: (
    <>
      <circle cx="32" cy="34" r="22" fill="#e09a4e" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
        <circle
          key={angle}
          cx={32 + 19 * Math.cos((angle * Math.PI) / 180)}
          cy={34 + 19 * Math.sin((angle * Math.PI) / 180)}
          r="6"
          fill="#c97932"
        />
      ))}
      <circle cx="32" cy="34" r="14" fill="#ffd98a" />
      <circle cx="26" cy="31" r="2" fill={INK} />
      <circle cx="38" cy="31" r="2" fill={INK} />
      <path d="M29 37c2 1.6 4 1.6 6 0" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M32 32v2" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="22" cy="36" r="2" fill={CHEEK} opacity="0.7" />
    </>
  ),
  duck: (
    <>
      <ellipse cx="28" cy="39" rx="16" ry="11" fill="#ffe066" />
      <g className="ill-wing">
        <ellipse cx="25" cy="41" rx="8" ry="5.5" fill="#ffc94d" />
      </g>
      <circle cx="42" cy="25" r="10" fill="#ffe066" />
      <path d="M50 25l8 3-8 3z" fill={ORANGE} />
      <circle cx="44" cy="23" r="1.6" fill={INK} />
      <path d="M28 49v5M37 49v5" stroke={ORANGE} strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),
  snail: (
    <>
      <path d="M8 49c8-6 34-10 48 0v5H8z" fill="#a6e28a" />
      <circle cx="26" cy="34" r="15" fill="#ffb86b" />
      <path d="M26 42c-8 0-10-6-7-11 2-5 8-7 13-5 6 2 8 9 5 14" fill="none" stroke="#e07f3a" strokeWidth="3" strokeLinecap="round" />
      <path d="M46 30c2-7 4-10 8-11M50 28c2-4 5-6 8-5" fill="none" stroke="#7fce6a" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="54" cy="18.5" r="2" fill={INK} />
      <circle cx="58" cy="23" r="2" fill={INK} />
    </>
  ),
  cat: (
    <>
      <path d="M16 22l4-12 10 8zM48 22l-4-12-10 8z" fill="#ffb86b" />
      <path d="M20 21l2-6 5 4zM44 21l-2-6-5 4z" fill="#ffd7b0" />
      <circle cx="32" cy="34" r="16" fill="#ffc27d" />
      <path d="M25 22l3 5M39 22l-3 5" stroke="#e58a45" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="26" cy="33" r="2" fill={INK} />
      <circle cx="38" cy="33" r="2" fill={INK} />
      <path d="M30 38l2 1.5L34 38" fill="none" stroke="#d96b8a" strokeWidth="2" strokeLinecap="round" />
      <path d="M24 41h-5M24 44l-5 1M40 41h5M40 44l5 1" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
  cow: (
    <>
      <path d="M16 18c-2-5 1-8 5-5M48 18c2-5-1-8-5-5" fill="none" stroke="#e8dcc8" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="14" cy="28" rx="6" ry="4" fill="#f5efe6" />
      <ellipse cx="50" cy="28" rx="6" ry="4" fill="#f5efe6" />
      <circle cx="32" cy="33" r="16" fill="#fff7ec" />
      <path d="M20 24c5-3 9-2 11 2-5 1-9 0-11-2zM44 24c-5-3-9-2-11 2 5 1 9 0 11-2z" fill={INK} opacity="0.75" />
      <ellipse cx="32" cy="40" rx="9" ry="6" fill="#ffc2d8" />
      <circle cx="29" cy="40" r="1.4" fill="#b9537f" />
      <circle cx="35" cy="40" r="1.4" fill="#b9537f" />
      <circle cx="25" cy="30" r="2" fill={INK} />
      <circle cx="39" cy="30" r="2" fill={INK} />
    </>
  ),
  sheep: (
    <>
      <circle cx="18" cy="28" r="10" fill="#fff8ee" />
      <circle cx="32" cy="18" r="11" fill="#fff8ee" />
      <circle cx="46" cy="28" r="10" fill="#fff8ee" />
      <ellipse cx="32" cy="38" rx="17" ry="14" fill="#fff8ee" />
      <ellipse cx="32" cy="38" rx="11" ry="12" fill="#f2d7c4" />
      <circle cx="27" cy="36" r="2" fill={INK} />
      <circle cx="37" cy="36" r="2" fill={INK} />
      <ellipse cx="32" cy="42" rx="2.2" ry="1.4" fill="#b9826a" />
      <path d="M29 45c2 1.5 4 1.5 6 0" fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M20 34c-4 0-6 2-6 5M44 34c4 0 6 2 6 5" fill="none" stroke="#f2d7c4" strokeWidth="3.5" strokeLinecap="round" />
    </>
  ),
  horse: (
    <>
      <path d="M20 18l2-8 8 6zM40 18l-2-8-8 6z" fill="#b87a4b" />
      <ellipse cx="32" cy="32" rx="15" ry="18" fill="#c98a57" />
      <path d="M20 20c4-6 12-9 20-6-2 3-5 5-9 5 4 4 4 12-2 16-1-4-5-6-9-4-3-4-3-8 0-11z" fill="#7b4b2a" />
      <ellipse cx="32" cy="44" rx="10" ry="7" fill="#f2d2b6" />
      <circle cx="26" cy="29" r="2" fill={INK} />
      <circle cx="38" cy="29" r="2" fill={INK} />
      <circle cx="28" cy="44" r="1.4" fill="#9c6a52" />
      <circle cx="36" cy="44" r="1.4" fill="#9c6a52" />
    </>
  ),
  elephant: (
    <>
      <circle cx="14" cy="30" r="13" fill="#8f9bb8" />
      <circle cx="50" cy="30" r="13" fill="#8f9bb8" />
      <circle cx="14" cy="30" r="7" fill="#c0c9de" />
      <circle cx="50" cy="30" r="7" fill="#c0c9de" />
      <circle cx="32" cy="30" r="16" fill="#aab5ce" />
      <path d="M32 40c0 11-1 16-8 16-4 0-5-4-2-5" fill="none" stroke="#aab5ce" strokeWidth="9" strokeLinecap="round" />
      <circle cx="25" cy="26" r="2" fill={INK} />
      <circle cx="39" cy="26" r="2" fill={INK} />
      <path d="M22 37c-2 3-2 5 0 7M42 37c2 3 2 5 0 7" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <circle cx="21" cy="33" r="2.2" fill={CHEEK} opacity="0.5" />
    </>
  ),
  tiger: (
    <>
      <path d="M15 22l3-12 11 8zM49 22l-3-12-11 8z" fill="#ff9f43" />
      <circle cx="32" cy="34" r="17" fill="#ffb14a" />
      <path d="M32 17v8M21 21l4 6M43 21l-4 6M15 34h7M49 34h-7M20 45l5-4M44 45l-5-4" stroke="#6b3d1a" strokeWidth="2.6" strokeLinecap="round" />
      <ellipse cx="32" cy="40" rx="8" ry="6" fill="#fff4e4" />
      <circle cx="26" cy="31" r="2" fill={INK} />
      <circle cx="38" cy="31" r="2" fill={INK} />
      <path d="M30 37l2 2 2-2" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M28 42c2 2 6 2 8 0" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  frog: (
    <>
      <circle cx="32" cy="37" r="18" fill="#74d07a" />
      <circle cx="21" cy="20" r="9" fill="#74d07a" />
      <circle cx="43" cy="20" r="9" fill="#74d07a" />
      <circle cx="21" cy="20" r="6" fill="#fff" />
      <circle cx="43" cy="20" r="6" fill="#fff" />
      <circle cx="22" cy="21" r="2.4" fill={INK} />
      <circle cx="42" cy="21" r="2.4" fill={INK} />
      <path d="M20 39c6 7 18 7 24 0" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="17" cy="38" r="2.6" fill={CHEEK} opacity="0.8" />
      <circle cx="47" cy="38" r="2.6" fill={CHEEK} opacity="0.8" />
    </>
  ),
  dragon: (
    <>
      <path d="M12 28c6-11 20-9 22 2 2 8-6 12-11 8" fill="none" stroke="#5fc9a8" strokeWidth="9" strokeLinecap="round" />
      <path d="M33 16l2-6 4 5 4-4 2 7" fill="none" stroke={YELLOW} strokeWidth="3" strokeLinecap="round" />
      <circle cx="37" cy="28" r="11" fill="#74dbb8" />
      <circle cx="42" cy="25" r="2" fill={INK} />
      <path d="M48 29c5 0 7 2 7 5-4 0-6-1-8-2" fill="#74dbb8" />
      <path d="M26 21c4-4 10-5 14-3" fill="none" stroke="#43a88c" strokeWidth="3" strokeLinecap="round" />
      <circle cx="12" cy="26" r="2" fill={INK} />
    </>
  ),
  hedgehog: (
    <>
      <path d="M10 46l6-10 2 6 6-12 3 7 5-13 5 12 4-8 5 11 6-6 3 9v4H10z" fill="#a26b3f" />
      <ellipse cx="32" cy="44" rx="16" ry="10" fill="#f2cfa8" />
      <circle cx="37" cy="40" r="2" fill={INK} />
      <circle cx="27" cy="36" r="1.6" fill={INK} />
      <ellipse cx="44" cy="42" rx="3" ry="2.4" fill={INK} />
      <path d="M22 47c3 2 7 2 10 0" fill="none" stroke={BROWN} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M20 52v4M34 53v4" stroke={BROWN} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  pencil: (
    <>
      <g transform="rotate(-35 32 32)">
        <rect x="14" y="23" width="34" height="18" rx="4" fill={YELLOW} />
        <rect x="14" y="23" width="34" height="6" fill="#ffe89a" />
        <rect x="46" y="23" width="8" height="18" rx="2" fill="#ff9ec4" />
        <path d="M14 23l-10 9 10 9z" fill="#f2d2b6" />
        <path d="M6 30l-2 2 4 1z" fill={INK} />
      </g>
      <path d="M46 12l5 5M51 8l4 4" stroke={YELLOW} strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),
  apple: (
    <>
      <path d="M32 18c-5-4-15-3-18 6-4 11 3 24 10 26 4 1 6-1 8-1s4 2 8 1c7-2 14-15 10-26-3-9-13-10-18-6z" fill={RED} />
      <path d="M32 18c0-5 2-8 6-10" fill="none" stroke={BROWN} strokeWidth="3" strokeLinecap="round" />
      <path d="M35 13c4-4 9-4 12-1-4 3-8 4-12 1z" fill={GREEN} />
      <ellipse cx="22" cy="27" rx="4" ry="6" fill="#fff" opacity="0.35" transform="rotate(-25 22 27)" />
    </>
  ),
  plane: (
    <>
      <path d="M12 34l32-8 10 4-10 6-32-2z" fill="#eef5ff" />
      <path d="M30 36l-8 14 14-10z" fill="#8cc7ff" />
      <path d="M30 28l-6-12 12 8z" fill="#8cc7ff" />
      <path d="M18 30l6 2" stroke={BLUE} strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="38" cy="31" r="2" fill={INK} />
      <g className="ill-propeller" transform="translate(51 30)">
        <ellipse cx="0" cy="-8" rx="2.5" ry="8" fill={BLUE} />
        <ellipse cx="0" cy="8" rx="2.5" ry="8" fill={BLUE} />
        <circle cx="0" cy="0" r="3" fill={YELLOW} />
      </g>
      <path d="M8 18c5-3 10-3 15 0M6 44c6 3 13 3 19 0" fill="none" stroke="#dce9ff" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  pear: (
    <>
      <path d="M32 16c6 0 8 5 8 10 0 8 8 12 8 21 0 9-7 14-16 14s-16-5-16-14c0-9 8-13 8-21 0-5 2-10 8-10z" fill="#cfe86a" />
      <path d="M32 16c0-5 2-8 5-10" fill="none" stroke={BROWN} strokeWidth="3" strokeLinecap="round" />
      <path d="M35 12c4-3 8-3 11 0-4 3-8 3-11 0z" fill={GREEN} />
      <ellipse cx="25" cy="42" rx="3.5" ry="6" fill="#fff" opacity="0.35" />
    </>
  ),
  pants: (
    <>
      <path d="M17 12h30l3 38H38l-4-21-4 21H14z" fill="#6aa9ff" />
      <rect x="17" y="12" width="30" height="7" rx="3" fill="#4f8fe0" />
      <path d="M32 19v10" stroke="#4f8fe0" strokeWidth="2" />
      <path d="M18 47h8M38 47h8" stroke="#d9ecff" strokeWidth="3" />
    </>
  ),
  flower: (
    <>
      <path d="M32 38v18" stroke="#4fb565" strokeWidth="4" strokeLinecap="round" />
      <path d="M32 47c-6-1-10-4-12-8 6-1 10 2 12 8zM32 51c6-1 10-4 12-8-6-1-10 2-12 8z" fill={GREEN} />
      {[0, 72, 144, 216, 288].map((angle) => (
        <circle
          key={angle}
          cx={32 + 10 * Math.cos((angle * Math.PI) / 180)}
          cy={24 + 10 * Math.sin((angle * Math.PI) / 180)}
          r="7"
          fill="#ff9ec4"
        />
      ))}
      <circle cx="32" cy="24" r="7" fill={YELLOW} />
      <circle cx="29.5" cy="23" r="1.2" fill={INK} />
      <circle cx="34.5" cy="23" r="1.2" fill={INK} />
    </>
  ),
  balloon: (
    <>
      <path d="M32 44c4 5-4 8 0 14" fill="none" stroke="#b9a8e8" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="32" cy="26" rx="17" ry="20" fill={PINK} />
      <path d="M26 46h12l-6 6z" fill="#e56b98" />
      <ellipse cx="25" cy="18" rx="4" ry="7" fill="#fff" opacity="0.4" transform="rotate(-25 25 18)" />
    </>
  ),
  watermelon: (
    <>
      <path d="M8 40c0-15 11-26 24-26s24 11 24 26z" fill="#ff6b7a" />
      <path d="M8 40c0-15 11-26 24-26s24 11 24 26" fill="none" stroke={GREEN} strokeWidth="7" />
      <path d="M8 40h48" stroke="#3fa85f" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="22" cy="27" rx="2" ry="3" fill={INK} />
      <ellipse cx="32" cy="22" rx="2" ry="3" fill={INK} />
      <ellipse cx="42" cy="27" rx="2" ry="3" fill={INK} />
      <ellipse cx="27" cy="35" rx="2" ry="3" fill={INK} />
      <ellipse cx="37" cy="35" rx="2" ry="3" fill={INK} />
    </>
  ),
  car: (
    <>
      <path d="M8 38c0-4 2-7 6-8l7-11c1-2 3-3 5-3h12c2 0 4 1 5 3l7 11c4 1 6 4 6 8v5H8z" fill="#ff7b7b" />
      <path d="M22 21h9v9H15zM35 21h5l6 9H35z" fill="#c9ecff" />
      <circle cx="20" cy="44" r="7" fill={INK} />
      <circle cx="44" cy="44" r="7" fill={INK} />
      <g className="ill-wheel">
        <circle cx="20" cy="44" r="3" fill="#e8e2f4" />
        <circle cx="44" cy="44" r="3" fill="#e8e2f4" />
      </g>
    </>
  ),
  fire: (
    <>
      <g className="ill-flame">
        <path d="M32 6c8 10 17 16 17 28 0 12-8 20-17 20s-17-8-17-20c0-7 4-11 8-16 1 4 3 7 6 8-1-8 1-14 3-20z" fill="#ff8a3d" />
        <path d="M32 26c4 5 8 9 8 15 0 5-4 9-8 9s-8-4-8-9c0-4 4-7 8-15z" fill={YELLOW} />
      </g>
      <circle cx="32" cy="48" r="2" fill="#fff" opacity="0.55" />
    </>
  ),
  sun: (
    <>
      <g className="ill-rays" stroke="#ffc93f" strokeWidth="3.5" strokeLinecap="round">
        <path d="M32 5v7M32 52v7M5 32h7M52 32h7M13 13l5 5M46 46l5 5M51 13l-5 5M18 46l-5 5" />
      </g>
      <circle cx="32" cy="32" r="15" fill={YELLOW} />
      <circle cx="26" cy="30" r="2" fill={INK} />
      <circle cx="38" cy="30" r="2" fill={INK} />
      <path d="M27 37c3 3 7 3 10 0" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <circle cx="22" cy="35" r="2.4" fill={CHEEK} opacity="0.8" />
      <circle cx="42" cy="35" r="2.4" fill={CHEEK} opacity="0.8" />
    </>
  ),
  grass: (
    <>
      <path d="M32 54V22M32 54c-8-8-12-16-12-26 8 4 12 12 12 26zM32 54c8-8 12-16 12-26-8 4-12 12-12 26z" fill={GREEN} stroke={GREEN} strokeWidth="2" strokeLinejoin="round" />
      <path d="M22 54c-6-5-9-11-9-18 6 3 9 9 9 18zM42 54c6-5 9-11 9-18-6 3-9 9-9 18z" fill="#8be08e" />
      <path d="M8 54h48" stroke="#4fb565" strokeWidth="3.5" strokeLinecap="round" />
    </>
  ),
  umbrella: (
    <>
      <path d="M32 8c14 0 25 11 25 24H7c0-13 11-24 25-24z" fill="#ff7b9c" />
      <path d="M7 32c5 0 6-4 12-4s7 4 13 4 7-4 13-4 7 4 12 4" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <path d="M32 32v18c0 4-3 6-6 6s-6-2-6-5" fill="none" stroke={BROWN} strokeWidth="3.5" strokeLinecap="round" />
    </>
  ),
  heart: (
    <>
      <path d="M32 55C14 43 6 33 6 22c0-8 6-14 13-14 5 0 10 3 13 8 3-5 8-8 13-8 7 0 13 6 13 14 0 11-8 21-26 33z" fill="#ff6b8b" />
      <ellipse cx="20" cy="21" rx="4" ry="7" fill="#fff" opacity="0.4" transform="rotate(-30 20 21)" />
    </>
  ),
  hand: (
    <>
      <rect x="20" y="28" width="26" height="26" rx="10" fill={SKIN} />
      <rect x="22" y="12" width="7" height="24" rx="3.5" fill={SKIN} />
      <rect x="30" y="7" width="7" height="29" rx="3.5" fill={SKIN} />
      <rect x="38" y="10" width="7" height="26" rx="3.5" fill={SKIN} />
      <rect x="45" y="20" width="7" height="30" rx="3.5" fill={SKIN} transform="rotate(12 48 32)" />
      <rect x="11" y="28" width="8" height="20" rx="4" fill={SKIN} transform="rotate(-32 15 38)" />
      <circle cx="30" cy="44" r="2.4" fill={CHEEK} opacity="0.7" />
    </>
  ),
  leaf: (
    <>
      <path d="M54 10C28 8 10 22 10 42c0 4 2 8 5 11 3-12 12-21 25-26-9 8-16 15-19 26 6 3 12 3 17 0 15-6 19-25 16-43z" fill="#4fb565" />
      <path d="M54 10C40 30 26 42 15 53" fill="none" stroke="#2f8f4c" strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),
  moon: (
    <>
      <path d="M44 8c-14 4-23 16-23 29 0 10 6 17 14 19-14 4-29-6-29-24C6 15 24 4 44 8z" fill={YELLOW} />
      <path d="M42 44l2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-5 2.6 1-5.5-4-3.9 5.5-.8z" fill="#ffe89a" />
      <circle cx="53" cy="22" r="2" fill="#ffe89a" />
    </>
  ),
  ear: (
    <>
      <path d="M22 50c-6-6-9-12-9-19 0-13 9-22 21-22 11 0 19 8 19 19 0 10-6 15-12 18-4 2-5 4-5 8 0 5-4 8-9 8-4 0-7-2-9-5" fill={SKIN} />
      <path d="M24 44c4-2 5-5 5-9 0-8 4-13 10-13s10 5 10 12c0 6-4 9-9 11" fill="none" stroke="#d98f7a" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M28 27c3-4 7-5 11-4" fill="none" stroke="#d98f7a" strokeWidth="2.6" strokeLinecap="round" />
    </>
  ),
  mountain: (
    <>
      <rect x="4" y="46" width="56" height="8" rx="4" fill="#8bd6a0" />
      <path d="M6 48l17-29 14 29z" fill="#7f9fd6" />
      <path d="M28 48l14-22 16 22z" fill="#5f82c4" />
      <path d="M23 19l6-9 6 10-5-2-3 3z" fill="#fff" />
      <path d="M42 26l4-6 5 7-4-1-2 2z" fill="#fff" />
      <circle cx="52" cy="16" r="5" fill={YELLOW} />
    </>
  ),
  door: (
    <>
      <rect x="14" y="8" width="36" height="52" rx="6" fill="#c58a52" />
      <rect x="19" y="13" width="26" height="19" rx="4" fill="#e2b07a" />
      <rect x="19" y="37" width="26" height="18" rx="4" fill="#e2b07a" />
      <circle cx="43" cy="34" r="3" fill={YELLOW} />
      <path d="M14 59c0-3 2-4 6-4h24c4 0 6 1 6 4z" fill={BROWN} />
    </>
  ),
  lamp: (
    <>
      <path d="M20 10h24l8 22H12z" fill={YELLOW} />
      <path d="M20 10h24" stroke="#ffc93f" strokeWidth="3" strokeLinecap="round" />
      <path d="M32 32v17" stroke="#8a82a6" strokeWidth="4" strokeLinecap="round" />
      <rect x="18" y="48" width="28" height="7" rx="3.5" fill="#a58bff" />
      <path d="M10 44l4-2M54 44l-4-2" stroke="#ffe27a" strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),
  star: (
    <>
      <path d="M32 6l7.5 15.5 17 2.5-12.3 12 2.9 17L32 44.8 16.9 53l2.9-17-12.3-12 17-2.5z" fill={YELLOW} />
      <circle cx="27" cy="30" r="1.8" fill={INK} />
      <circle cx="37" cy="30" r="1.8" fill={INK} />
      <path d="M29 35c2 2 4 2 6 0" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M54 12l1.5 3 3 1.5-3 1.5-1.5 3-1.5-3-3-1.5 3-1.5z" fill="#fff" opacity="0.8" />
    </>
  ),
  book: (
    <>
      <path d="M8 14c7-3 15-3 24 2v38c-9-5-17-5-24-2z" fill="#74b9ff" />
      <path d="M56 14c-7-3-15-3-24 2v38c9-5 17-5 24-2z" fill={BLUE} />
      <path d="M12 18c6-2 12-1 18 2v29c-6-3-12-4-18-2z" fill="#fff" />
      <path d="M52 18c-6-2-12-1-18 2v29c6-3 12-4 18-2z" fill="#fff" />
      <path d="M32 16v38" stroke="#4f8fe0" strokeWidth="2.5" />
      <path d="M45 20v14l-3-3-3 3V19z" fill="#ff7b9c" />
    </>
  ),
  house: (
    <>
      <path d="M8 30L32 10l24 20z" fill="#ff7b7b" />
      <rect x="14" y="30" width="36" height="26" rx="3" fill="#fff4dc" />
      <rect x="27" y="38" width="11" height="18" rx="2" fill="#c58a52" />
      <rect x="17" y="35" width="8" height="9" rx="2" fill="#a9dcff" />
      <circle cx="47" cy="22" r="2.5" fill={YELLOW} />
      <circle cx="43" cy="46" r="1.4" fill={YELLOW} />
    </>
  ),
  egg: (
    <>
      <path d="M32 6C21 6 12 22 12 37c0 12 9 20 20 20s20-8 20-20C52 22 43 6 32 6z" fill="#fff7e8" />
      <path d="M12 42c5-3 10 2 15-1s9 1 14-1 8 2 11 0c0 11-8 17-20 17s-20-6-20-15z" fill="#ffe0b8" opacity="0.55" />
      <circle cx="24" cy="28" r="3" fill="#fff" opacity="0.7" />
      <circle cx="27" cy="41" r="1.6" fill={INK} />
      <circle cx="37" cy="41" r="1.6" fill={INK} />
      <path d="M29 45c2 1.6 4 1.6 6 0" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  candy: (
    <>
      <path d="M16 32L4 22v20zM48 32l12-10v20z" fill="#ff9ec4" />
      <circle cx="32" cy="32" r="16" fill="#ff6b8b" />
      <path d="M22 22c7 4 13 4 20 0M22 42c7-4 13-4 20 0M32 16v32" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <circle cx="32" cy="32" r="4" fill="#ffe27a" />
    </>
  ),
  ball: (
    <>
      <circle cx="32" cy="32" r="21" fill={BLUE} />
      <path d="M32 11c8 6 12 13 12 21s-4 15-12 21c-8-6-12-13-12-21s4-15 12-21z" fill="#fff" opacity="0.9" />
      <path d="M12 26c12 4 28 4 40 0M12 40c12-4 28-4 40 0" fill="none" stroke="#3f80d6" strokeWidth="2.4" />
      <circle cx="32" cy="32" r="5" fill={YELLOW} />
    </>
  ),
  shirt: (
    <>
      <path d="M22 10l10 5 10-5 12 8-7 10-5-3v27H22V25l-5 3-7-10z" fill="#74c0ff" />
      <path d="M26 11c2 4 10 4 12 0" fill="none" stroke="#3f80d6" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M32 30l2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-5 2.6 1-5.5-4-3.9 5.5-.8z" fill="#fff" opacity="0.85" />
    </>
  ),
  skirt: (
    <>
      <path d="M22 12h20l12 38H10z" fill="#ff9ec4" />
      <rect x="22" y="11" width="20" height="7" rx="3" fill="#ff6b8b" />
      <path d="M32 20v28M22 24l-4 22M42 24l4 22" stroke="#ffd0e2" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="20" cy="46" r="2" fill="#fff" opacity="0.75" />
      <circle cx="44" cy="46" r="2" fill="#fff" opacity="0.75" />
    </>
  ),
  water: (
    <>
      <path d="M32 6C23 19 14 29 14 40c0 11 8 18 18 18s18-7 18-18C50 29 41 19 32 6z" fill={BLUE} />
      <path d="M24 38c-1 7 2 12 8 14" fill="none" stroke="#bfe8ff" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="42" cy="22" r="2.5" fill="#bfe8ff" opacity="0.8" />
      <circle cx="48" cy="34" r="1.8" fill="#bfe8ff" opacity="0.8" />
    </>
  ),
  cloud: (
    <>
      <circle cx="20" cy="36" r="11" fill="#fff" />
      <circle cx="33" cy="27" r="13" fill="#fff" />
      <circle cx="46" cy="36" r="11" fill="#fff" />
      <rect x="16" y="34" width="34" height="14" rx="7" fill="#fff" />
      <path d="M20 42c8 3 18 3 26 0" fill="none" stroke="#d6e9ff" strokeWidth="3" strokeLinecap="round" />
      <circle cx="26" cy="36" r="1.6" fill={INK} />
      <circle cx="40" cy="36" r="1.6" fill={INK} />
    </>
  ),
  snow: (
    <>
      <g stroke="#8fd0ff" strokeWidth="3.2" strokeLinecap="round">
        <path d="M32 6v52M9 19l46 26M55 19L9 45" />
        <path d="M32 14l-5 5M32 14l5 5M32 50l-5-5M32 50l5-5" />
      </g>
      <circle cx="32" cy="32" r="6" fill="#e8f6ff" />
      <circle cx="32" cy="32" r="2.5" fill={BLUE} />
    </>
  ),
  cup: (
    <>
      <path d="M14 22h30v22c0 6-5 10-11 10h-8c-6 0-11-4-11-10z" fill="#fff" />
      <path d="M14 22h30" stroke="#ff9ec4" strokeWidth="4" strokeLinecap="round" />
      <path d="M44 28h4c4 0 6 3 6 6s-2 7-6 7h-4" fill="none" stroke="#74b9ff" strokeWidth="4" />
      <path d="M26 16l3-8M35 16l3-8" stroke="#ff9ec4" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="29" cy="38" r="1.6" fill={INK} />
      <circle cx="37" cy="38" r="1.6" fill={INK} />
      <path d="M30 42c1.5 1.5 3.5 1.5 5 0" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  shoe: (
    <>
      <path d="M8 42c0-5 4-8 10-8h9l6-14c2 0 5 1 6 5l3 9c6 1 14 5 14 12v4H8z" fill="#ffb347" />
      <path d="M8 46h48v6c0 2-2 3-4 3H12c-2 0-4-1-4-3z" fill="#fff4e4" />
      <path d="M28 24l6 3M30 30l6 3M27 36l6 2" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),
  gift: (
    <>
      <rect x="10" y="28" width="44" height="28" rx="5" fill="#ff7b9c" />
      <rect x="6" y="20" width="52" height="12" rx="4" fill="#ff9ec4" />
      <rect x="28" y="20" width="8" height="36" fill={YELLOW} />
      <path d="M32 20c-3-8-12-10-14-6-2 5 6 7 14 6zM32 20c3-8 12-10 14-6 2 5-6 7-14 6z" fill={YELLOW} />
    </>
  ),
  coin: (
    <>
      <circle cx="32" cy="32" r="21" fill="#ffc93f" />
      <circle cx="32" cy="32" r="16" fill="#ffe07c" />
      <path d="M24 22l8 11 8-11M32 33v13M25 36h14" fill="none" stroke="#c28a00" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20 24c2-4 5-6 8-7" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
    </>
  ),
  music: (
    <>
      <path d="M24 44V16l28-5v27" fill="none" stroke="#a58bff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="19" cy="44" rx="8" ry="6" fill="#a58bff" />
      <ellipse cx="47" cy="38" rx="8" ry="6" fill={PINK} />
      <circle cx="38" cy="12" r="3" fill={YELLOW} />
    </>
  ),
  number: null,
  redcircle: (
    <>
      <circle cx="32" cy="32" r="22" fill="#ff4d4d" />
      <circle cx="32" cy="32" r="14" fill="none" stroke="#ff9e9e" strokeWidth="3" strokeDasharray="4 4" />
      <ellipse cx="24" cy="20" rx="5" ry="3" fill="#fff" opacity="0.5" transform="rotate(-30 24 20)" />
      <circle cx="38" cy="36" r="3" fill="#fff" opacity="0.35" />
    </>
  ),
  question: (
    <>
      <path d="M8 16c0-5 4-8 9-8h30c5 0 9 3 9 8v20c0 5-4 8-9 8H30l-10 9 2-9h-5c-5 0-9-3-9-8z" fill="#74b9ff" />
      <path d="M25 23c0-4 3-7 8-7s8 3 8 7c0 3-2 5-5 6-2 1-3 2-3 4" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <circle cx="33" cy="42" r="3" fill="#fff" />
    </>
  ),
  salt: (
    <>
      <path d="M22 26h20l4 26c0 3-2 5-5 5H23c-3 0-5-2-5-5z" fill="#fff" />
      <rect x="21" y="16" width="22" height="11" rx="4" fill="#8cc7ff" />
      <circle cx="28" cy="20" r="1.4" fill="#fff" />
      <circle cx="34" cy="19" r="1.4" fill="#fff" />
      <circle cx="31" cy="23" r="1.4" fill="#fff" />
      <circle cx="27" cy="34" r="1.2" fill="#b9c6dd" />
      <circle cx="36" cy="39" r="1.2" fill="#b9c6dd" />
      <circle cx="30" cy="45" r="1.2" fill="#b9c6dd" />
      <circle cx="52" cy="44" r="2" fill="#e8eef8" />
      <circle cx="56" cy="38" r="1.5" fill="#e8eef8" />
    </>
  ),
  rice: (
    <>
      <path d="M10 32h44c0 14-9 22-22 22S10 46 10 32z" fill="#74b9ff" />
      <path d="M14 32c2-9 9-14 18-14s16 5 18 14z" fill="#fff7e8" />
      <path d="M48 14l-8 18M54 16l-7 17" stroke="#c58a52" strokeWidth="3" strokeLinecap="round" />
      <circle cx="25" cy="28" r="1.2" fill="#e8dcc8" />
      <circle cx="34" cy="25" r="1.2" fill="#e8dcc8" />
    </>
  ),
  lake: (
    <>
      <ellipse cx="32" cy="40" rx="27" ry="15" fill="#9be3b8" />
      <ellipse cx="32" cy="40" rx="21" ry="11" fill="#74c8ff" />
      <path d="M16 40c4 3 8-3 12 0s8-3 12 0 6-2 8 0" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
      <path d="M32 18l10 14H28z" fill="#fff" />
      <path d="M30 32h8l-1 6h-6z" fill="#ff9f43" />
      <path d="M32 16v22" stroke="#8a5a3a" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M9 50c4 4 10 5 14 4M55 50c-4 4-10 5-14 4" fill="none" stroke="#5ccf7a" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  honey: (
    <>
      <path d="M19 24h26l3 25c.4 3-2 5-4 5H20c-2 0-4.4-2-4-5z" fill="#ffb347" />
      <rect x="18" y="17" width="28" height="9" rx="4" fill="#ffe08a" />
      <path d="M22 35c6 3 14 3 20 0" fill="none" stroke="#fff3c4" strokeWidth="3" strokeLinecap="round" />
      <path d="M45 12l8-6" stroke="#c98a57" strokeWidth="3" strokeLinecap="round" />
      <circle cx="45" cy="14" r="5" fill="#ffe27a" />
      <circle cx="48" cy="20" r="2.4" fill="#ffb347" />
    </>
  ),
  flag: (
    <>
      <path d="M17 9v47" stroke="#8a5a3a" strokeWidth="4" strokeLinecap="round" />
      <path d="M20 12c10-5 19 5 29 0v23c-10 5-19-5-29 0z" fill="#ff7b9c" />
      <path d="M20 24c10-5 19 5 29 0" fill="none" stroke="#fff" strokeWidth="2.4" opacity="0.75" />
      <circle cx="17" cy="8" r="3.5" fill="#ffe27a" />
    </>
  ),
  pull: (
    <>
      <ellipse cx="32" cy="55" rx="17" ry="5" fill="#c98f5e" opacity="0.4" />
      <path d="M36 26c5 3 7 8 6 13-2 6-9 9-16 8-7-1-11-7-9-15 2-6 8-9 14-8 2 0 4 1 5 2z" fill="#fff4e6" />
      <path d="M23 47c4 2 12 2 17-1" fill="none" stroke="#e8c39e" strokeWidth="2" strokeLinecap="round" />
      <path d="M31 18c-3-6-1-11 1-12 2 3 4 5 3 11" fill={GREEN} />
      <path d="M33 18c1-6 5-8 8-7-1 3-1 6-5 9" fill="#7fe08f" />
      <path d="M30 19c-5-4-8-4-11-2 2 2 4 5 9 5" fill="#4bb56a" />
      <path d="M49 28l5-4M49 35l5 1M50 21l4-5" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  torch: (
    <>
      <ellipse cx="32" cy="57" rx="14" ry="4" fill="#c98f5e" opacity="0.35" />
      <rect x="28" y="31" width="8" height="24" rx="4" fill={BROWN} transform="rotate(10 32 43)" />
      <path d="M33 14c6 6 10 10 7 17-1 4-5 6-9 5-5 1-9-3-8-9 1-4 5-7 6-11 1 3 2 2 4-2z" fill={ORANGE} />
      <path d="M32 24c3 3 4 6 2 9-1 2-4 2-5 0-1-3 1-5 3-9z" fill={YELLOW} />
      <circle cx="48" cy="18" r="2.2" fill={YELLOW} />
      <circle cx="15" cy="22" r="1.8" fill={ORANGE} />
    </>
  ),
  wind: (
    <>
      <path d="M8 22h28c6 0 8-4 6-8-2-3-6-3-8 0M8 32h40c6 0 8 5 5 9-2 3-6 3-8 0M8 42h20c5 0 7 4 4 7-2 2-5 2-7 0" fill="none" stroke="#5fd6b8" strokeWidth="4" strokeLinecap="round" />
      <circle cx="14" cy="12" r="2.5" fill="#bfe8ff" />
    </>
  ),
  walk: (
    <>
      <path d="M14 50c-3-4 0-10 5-12 5-2 10 0 11 5 1 4-1 8-5 10-4 1-8 1-11-3z" fill={ORANGE} />
      <path d="M36 34c-3-4 0-10 5-12 5-2 10 0 11 5 1 4-1 8-5 10-4 1-8 1-11-3z" fill={ORANGE} />
      <path d="M28 18c2-4 6-5 9-3" fill="none" stroke={YELLOW} strokeWidth="3" strokeLinecap="round" />
      <circle cx="42" cy="14" r="2.5" fill="#5fd6b8" />
    </>
  ),
  up: (
    <>
      <circle cx="32" cy="32" r="22" fill="#5fd6b8" />
      <path d="M32 46V18M21 29l11-11 11 11" fill="none" stroke="#fff" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="48" cy="14" r="2.5" fill={YELLOW} />
    </>
  ),
};

const NUMBER_DIGITS: Record<string, string> = {
  一: '1',
  二: '2',
  三: '3',
  四: '4',
  五: '5',
  六: '6',
  七: '7',
  八: '8',
  九: '9',
  十: '10',
};

function NumberTile({ word }: { word: string }) {
  const digit = NUMBER_DIGITS[word] ?? word;
  return (
    <>
      <rect x="7" y="10" width="50" height="46" rx="16" fill="#ffe07c" />
      <rect x="12" y="15" width="40" height="36" rx="11" fill="#fff3bd" opacity="0.9" />
      <circle cx="14" cy="12" r="4" fill="#ff8fa3" />
      <circle cx="50" cy="12" r="4" fill="#74c0ff" />
      <text
        x="32"
        y="44"
        textAnchor="middle"
        fontSize={digit.length > 1 ? 27 : 35}
        fontWeight="900"
        fill="#7a5200"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {digit}
      </text>
    </>
  );
}

function FallbackTile({ word }: { word: string }) {
  const letter = [...word][0] ?? '?';
  return (
    <>
      <rect x="5" y="5" width="54" height="54" rx="18" fill="#ece6ff" />
      <circle cx="32" cy="32" r="20" fill="#fff" />
      <text
        x="32"
        y="41"
        textAnchor="middle"
        fontSize="25"
        fontWeight="900"
        fill="#6b4ce6"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {letter}
      </text>
    </>
  );
}

export function Illustration({
  word,
  className,
  asTile = false,
}: {
  word: string;
  className?: string;
  asTile?: boolean;
}) {
  const { id } = pictureFor(word);
  return (
    <svg
      className={className ? `illustration ${className}` : 'illustration'}
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
    >
      {asTile ? (
        <FallbackTile word={word} />
      ) : id === 'number' ? (
        <NumberTile word={word} />
      ) : id ? (
        ART[id]
      ) : (
        <FallbackTile word={word} />
      )}
    </svg>
  );
}
