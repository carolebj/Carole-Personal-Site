import { Star, useSeasonalFooter } from "./ChristmasOrnament";

// Faceted seasonal cut-outs share a palette with the Cotonou panorama. These
// are paper scenery, not UI icons: the enclosing layer never intercepts input.

function Snowball({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 20})`}>
      <circle r="20" fill="#d6c7d6" stroke="#b491a4" strokeWidth=".8" />
      <path fill="#fffaf1" d="M-12-16A20 20 0 0 1 19 4Q7 21-9 10T-12-16" />
      <path fill="#eadfe5" d="M1 13Q10 15 19 4Q12 23-8 17Z" />
      <circle cx="-9" cy="-2" r="1.75" fill="#f2dbcc" />
      <circle cx="-6" cy="-7" r="1.15" fill="#f2dbcc" />
    </g>
  );
}

// The same wool cap fits the snowman and the CT monogram at different scales.
function Cap() {
  return (
    <>
      <path fill="#a6253f" d="M9 28C14 14 23 0 34 2q9 2 14 17l-12-6 1 15Z" />
      <path fill="#df4a4b" d="M10 26Q27-8 38 6q-11-2-17 21Z" />
      <path fill="#681832" d="M24 25 34 9l3 16Z" />
      <path fill="#ffefe3" stroke="#b68289" strokeWidth=".85" d="M8 23Q21 20 37 23q4 1 2 7-18-2-31 1-4-3 0-8Z" />
      <circle cx="47" cy="18" r="5" fill="#fff2e7" stroke="#b68289" />
    </>
  );
}

function Snowman() {
  return (
    <>
      <ellipse cx="100" cy="103" rx="99" ry="6" fill="#9a829a" opacity=".22" />
      <g fill="none" stroke="#633437" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="m71 77-16-22-3-19M54 52 39 41m14 6 10-11M105 76l27-12 13-16m-10 12 17-1m-24 7 2-13" />
      </g>
      <Snowball x={88} y={79} r={30} />
      <Snowball x={89} y={42} r={22} />
      <g transform="translate(53 -1) rotate(-13 35 32) scale(1.32 1.06)"><Cap /></g>
      <path d="M67 55q16 8 41 1l1 10q-24 7-43-1Z" fill="#9e183f" />
      <path d="M102 57q14 2 27 22l-11 7q-7-13-20-20Z" fill="#db4149" />
      <path d="m113 68 6 9m-44-19-2 8m9-6-1 8" stroke="#ffbc62" strokeWidth="3.5" />
      <g fill="#502335">
        <circle cx="77" cy="42" r="2.2" /><circle cx="91" cy="41" r="2.3" />
        <circle cx="85" cy="77" r="2.3" /><circle cx="84" cy="88" r="2.5" />
      </g>
      <path d="m84 44 1 5-16-2Z" fill="#dc6429" />
      <path d="M83 52q5 3 10-2" stroke="#572536" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      <Snowball x={36} y={91} r={14} />
      <Snowball x={54} y={97} r={10} />
      <Snowball x={126} y={96} r={11} />
      <Snowball x={153} y={89} r={17} />
      <Snowball x={179} y={99} r={7} />
      <Star x={27} y={20} size={22} /><Star x={161} y={32} size={19} />
      <circle cx="18" cy="62" r="3" fill="#dfb9a7" /><circle cx="128" cy="22" r="3" fill="#dfb9a7" />
    </>
  );
}

function Sprig() {
  return (
    <>
      {[-98, -61, -20, 18, 58, 96].map((angle, i) => (
        <g key={angle} transform={`translate(88 47) rotate(${angle}) scale(${i % 2 ? 0.8 : 1} ${0.52 + Math.abs(angle) / 325})`}>
          <path d="M0 0Q-25-20-14-47l4 7Q-14-60 0-83 16-62 10-42l6-7Q25-21 0 0" fill="#215248" />
          <path d="M0 0Q-25-20-14-47l4 7Q-14-60 0-83Z" fill={i % 2 ? "#499381" : "#628473"} />
          <path d="M0-3v-65" stroke="#d3aa61" />
        </g>
      ))}
      <g fill="#941e46">
        <circle cx="80" cy="43" r="9" />
        <circle cx="98" cy="43" r="10" />
        <circle cx="89" cy="54" r="9" />
      </g>
      <g fill="#ec5150">
        <circle cx="77.5" cy="41" r="5" /><circle cx="95" cy="41" r="6" /><circle cx="87" cy="52" r="5"/>
      </g>
      <g fill="#ffdab0">
        <circle cx="77" cy="39" r="2" /><circle cx="95" cy="39" r="2" /><circle cx="86" cy="51" r="2"/>
      </g>
      <Star x={21} y={20} size={24} /><Star x={149} y={11} size={16} />
      <circle cx="164" cy="32" r="3" fill="#c0782f"/><circle cx="108" cy="5" r="3" fill="#c0782f"/>
    </>
  );
}

function Garland({ compact = false }: { compact?: boolean }) {
  const bulbs = compact ? 10 : 24;
  return (
    <>
      <path d="M0 0Q200 72 400 0Q600 72 800 0" fill="none" stroke="#825039" strokeWidth="2" />
      {Array.from({ length: bulbs }, (_, i) => {
        const t = ((i % (bulbs / 2)) + 0.5) * 2 / bulbs;
        const x = (i + 0.5) * 800 / bulbs;
        const y = 144 * t * (1 - t);
        const color = ["#ffb43d", "#f57062", "#ffc650", "#51ac95"][i % 4];
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${(0.5 - t) * 40}) scale(${compact ? 2.4 : 1})`}>
            <rect x="-3.5" y="-1" width="7" height="7" rx="1" fill="#946346" />
            <g className="christmas-lamp" style={{ animationDelay: `${-0.35 * (i % 9)}s` }}>
              <circle cy="13" r="13" fill={color} opacity=".21" />
              <ellipse cy="12" rx="5.5" ry="8" fill={color} />
              <ellipse cx="-1" cy="11" rx="2" ry="4" fill="#fff7ba" />
            </g>
          </g>
        );
      })}
      <Star x={400} y={compact ? 43 : 20} size={compact ? 113 : 46} />
    </>
  );
}

function Ribbon() {
  return (
    <>
      <path fill="#b61f43" d="M0 0h34l84 84v34z" />
      <path fill="#771736" d="M0 0l118 118v-6L6 0Z" />
      <path d="m27 0 91 91M8 0l110 110" stroke="#f2b365" strokeWidth="2.5" />
      <Star x={68} y={50} size={48} />
    </>
  );
}

function Parcels() {
  return (
    <>
      <path fill="#dfd4df" d="M2 88Q16 74 39 84T82 81Q130 73 153 87T211 88Q220 94 191 95L12 96Q-4 96 2 88" />
      {[34, 75].map((x, i) => (
        <g key={x} transform={`translate(${x} 89) scale(${i ? 1 : 0.72})`}>
          <path fill="#774430" d="M-4 0V-22H4V0Z" />
          <path fill="#195547" d="M0-8h-33l19-26h-12l17-22h-9L0-80Z" />
          <path fill="#427969" d="M0-8h33L14-34h12L9-56h9L0-80Z" />
          <path fill="#fff9ef" d="M0-80l-11 15 11-4 8 1Zm-15 24-11 22 9-9 6 1Z" />
          <Star x={0} y={-78} size={21} />
        </g>
      ))}
      {[["#942347", "#ffbe52"], ["#f2a44c", "#a1233d"]].map(([paper, band], i) => (
        <g key={paper} transform={i ? "translate(149 93) scale(.72)" : "translate(116 89)"}>
          <path d="M0-40Q-20-66-22-52T0-40Q19-67 22-52T0-40" stroke={band} strokeWidth="5" fill="none" />
          <path d="M-23 0v-36h-3v-8h52v8h-3V0Z" fill={paper} />
          <path d="M-23-36h46v4h-46Z" fill="#340926" opacity=".3" />
          <path d="M-5-44H5V0H-5ZM-23-22h46v6h-46Z" fill={band} />
        </g>
      ))}
      <Snowball x={178} y={80} r={13} /><Snowball x={196} y={85} r={8} />
      <Star x={111} y={15} size={13} /><Star x={166} y={32} size={26} />
    </>
  );
}

// The branches stay in the page margins and scroll away with the hero.
// Render each folded paper sprig once per corner, never as a fixed overlay.
function Branch() {
  return (
    <>
      {[[-6, 24, 0.92], [38, 6, 1.13], [76, 4, 0.88], [105, 12, 0.72]].map(([angle, x, size]) => (
        <g key={angle} transform={`translate(${x} -8) rotate(${angle}) scale(${size})`}>
          <path d="M0 0Q65 10 157 17" fill="none" stroke="#5d4130" strokeWidth="4" />
          {Array.from({ length: 8 }, (_, i) => (
            <g key={i} transform={`translate(${i * 18} ${i * 2.3}) scale(${1.25 - i * 0.08})`}>
              <path d="M0 0Q19 7 39-20 8-18 0 0" fill={i % 3 ? "#326857" : "#1e4d45"} />
              <path d="M0 0Q15-3 39-20 8-18 0 0" fill="#57836b" />
              <path d="M0 0Q17-2 35 30 7 26 0 0" fill="#173f39" />
              <path d="M0 0 35 30Q23 2 0 0" fill={i % 3 ? "#38735b" : "#698e70"} />
              <path d="M0 0 29 24M0 0l30-16" stroke="#eac986" strokeWidth=".9" fill="none" />
            </g>
          ))}
        </g>
      ))}
      <path d="M29 0v129M107 0v59" stroke="#d5a752" strokeWidth="2"/>
      <g transform="translate(29 124)">
        <path fill="#d4994b" d="M-6-24H6v9H-6Z" />
        <circle r="20" fill="#a52145" />
        <path fill="#df4846" d="M0-20A20 20 0 0 0 0 20Q-14 0 0-20" />
        <path fill="#f89b73" d="M0-20Q-14 0 0 20Z" />
        <path fill="#661733" d="M0-20A20 20 0 0 1 0 20Q23 0 0-20" />
        <path d="M-20 0Q0-8 20 0" stroke="#ffd073" strokeWidth="2" fill="none"/>
      </g>
      <Star x={107} y={64} size={49} />
      <Star x={69} y={114} size={21} />
      <Star x={152} y={35} size={20} />
      <g transform="translate(-11 -6) scale(.64)"><Sprig /></g>
    </>
  );
}

function Crystals() {
  return (
    <>
      {[[37, 65, 1], [103, 152, 0.64], [38, 283, 0.8]].map(([x, y, size]) => (
        <g key={y} transform={`translate(${x} ${y}) rotate(${y}) scale(${size})`}>
          <g stroke="currentColor" strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            {[0, 60, 120, 180, 240, 300].map(angle => (
              <path key={angle} transform={`rotate(${angle})`} d="M0 0v-31m-8 4 8 8 8-8m-14 13 6 5 6-5" />
            ))}
          </g>
          <circle r="6" fill="#f9bc5b" />
        </g>
      ))}
      <Star x={100} y={13} size={23} /><Star x={41} y={190} size={30} />
      <Star x={94} y={337} size={20} />
      <g fill="currentColor">
        <circle cx={43} cy={8} r={4} /><circle cx={76} cy={103} r={5} />
        <circle cx={17} cy={150} r={3} /><circle cx={68} cy={224} r={4} />
        <circle cx={103} cy={273} r={6} /><circle cx={44} cy={357} r={5} />
      </g>
    </>
  );
}

const motifs = {
  crystals: ["0 0 128 362", Crystals],
  branch: ["0 0 200 156", Branch],
  parcels: ["0 0 214 98", Parcels],
  cap: ["0 0 54 33", Cap],
  snowman: ["0 0 200 110", Snowman],
  sprig: ["0 0 176 72", Sprig],
  garland: ["0 0 800 60", Garland],
  lights: ["0 -12 800 126", () => <Garland compact />],
  ribbon: ["0 0 118 118", Ribbon],
} as const;

export function ChristmasTrim({ motif, className }: { motif: keyof typeof motifs; className: string }) {
  const { christmas } = useSeasonalFooter();
  if (!christmas) return null;
  const [viewBox, Design] = motifs[motif];
  return (
    <svg
      aria-hidden="true"
      viewBox={viewBox}
      className={"christmas-trim pointer-events-none absolute select-none " + className}
    >
      <Design />
    </svg>
  );
}
