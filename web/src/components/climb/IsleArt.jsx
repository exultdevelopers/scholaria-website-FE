/* A floating island from the original prototype, with each programme's emblem on top:
   a seedling (JSSP), a compass (Akam), a kite (The Art of Learning). */
const OBJ = {
  seed: (
    <>
      <path d="M100 90C100 72 97 60 102 40" stroke="#2F8F57" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M100 64C84 52 72 56 66 66C80 73 93 71 100 64Z" fill="#3DBE7A" />
      <path d="M102 48C118 32 134 36 140 45C125 57 111 55 102 48Z" fill="#5BD893" />
      <path d="M104 47C116 42 126 42 134 45" stroke="#fff" strokeOpacity=".5" strokeWidth="2" fill="none" />
      <ellipse cx="100" cy="91" rx="11" ry="6" fill="#A0703F" />
      <circle cx="60" cy="88" r="4" fill="#fff" opacity=".7" />
      <circle cx="140" cy="94" r="3" fill="#fff" opacity=".6" />
    </>
  ),
  compass: (
    <>
      <rect x="94" y="78" width="12" height="14" rx="3" fill="#5A3FE0" />
      <circle cx="100" cy="52" r="30" fill="#fff" stroke="#7B5CFF" strokeWidth="6" />
      <circle cx="100" cy="52" r="21" fill="#F1ECFF" />
      <path d="M100 30L107 52H93Z" fill="#FF5E57" />
      <path d="M93 52H107L100 74Z" fill="#7B5CFF" />
      <circle cx="100" cy="52" r="3.5" fill="#fff" />
      <path d="M142 26l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#FFE27A" />
    </>
  ),
  kite: (
    <>
      <path d="M120 78C110 92 98 82 86 92" stroke="#0E1A3A" strokeOpacity=".6" strokeWidth="2" fill="none" />
      <path d="M120 12L148 44H120Z" fill="#FFC23D" />
      <path d="M120 12V44H92Z" fill="#FF6A3D" />
      <path d="M92 44H120V80Z" fill="#FF5E8A" />
      <path d="M120 44H148L120 80Z" fill="#4FB3FF" />
      <path d="M112 86l-6 4 6 3zM102 82l-6 3 6 4z" fill="#FF5E57" />
      <circle cx="70" cy="90" r="7" fill="#FF6A3D" />
      <circle cx="132" cy="95" r="5" fill="#4FB3FF" />
      <circle cx="148" cy="89" r="3.5" fill="#FFC23D" />
    </>
  ),
};

export default function IsleArt({ obj, isl, className }) {
  return (
    <svg className={className} viewBox="0 0 200 150" aria-hidden="true">
      <path d="M26 92C40 122 70 146 100 148C130 146 160 122 174 92Z" fill="#8C7A6B" />
      <path d="M58 98C74 128 92 144 100 148C112 140 128 120 142 98Z" fill="#6E5E52" />
      <path d="M150 104l8 22 6-24z" fill="#6E5E52" />
      <ellipse cx="100" cy="92" rx="76" ry="19" fill={isl} />
      <ellipse cx="94" cy="87" rx="58" ry="9" fill="#fff" opacity=".28" />
      {OBJ[obj]}
    </svg>
  );
}
