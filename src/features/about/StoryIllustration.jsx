function Island() {
  return (
    <>
      <defs>
        <linearGradient id="story-grass" x2=".75" y2="1">
          <stop stopColor="#c5f69a" />
          <stop offset=".55" stopColor="#4ac980" />
          <stop offset="1" stopColor="#138e74" />
        </linearGradient>
        <linearGradient id="story-rock" x2="0" y2="1">
          <stop stopColor="#20685c" />
          <stop offset="1" stopColor="#041e22" />
        </linearGradient>
        <g id="story-pine">
          <ellipse rx="24" ry="8" fill="#06342b" opacity=".4" />
          <path fill="#4a5141" d="M-4 0v-26h8V0z" />
          <path fill="#0b7658" d="M0-112L-22-59H-15L-32-28L0-12L32-28L15-59H22Z" />
          <path fill="#044337" d="M0-112V-12L32-28L15-59H22Z" />
          <path fill="#63da8c" d="M0-112L-22-59L0-70Z" />
          <path fill="#22a974" d="M-15-59L0-49V-70L-22-59Z" />
        </g>
        <g id="story-cube">
          <path fill="#bbffda" d="M0-12L14-5 0 2-14-5Z" />
          <path fill="#49d398" d="M-14-5L0 2V18L-14 11Z" />
          <path fill="#0a806c" d="M14-5L0 2V18L14 11Z" />
        </g>
        <g id="story-window">
          <path fill="#134847" d="M0 0H15V24H0Z" />
          <path fill="#63dbcd" d="M2 3H13V21H2Z" />
          <path fill="#d8fff0" d="M2 3H13L2 15Z" />
        </g>
      </defs>
      <g fill="none" stroke="#72ead1">
        <ellipse cx="300" cy="312" rx="275" ry="95" strokeOpacity=".23" />
        <ellipse cx="300" cy="312" rx="290" ry="105" strokeOpacity=".5" strokeDasharray="1 10" />
        <path d="M300 10V452M25 248H575" strokeDasharray="2 8" strokeOpacity=".28" />
      </g>
      <g className="island-sparks" fill="#baffd9">
        <path d="M95 102q0 13 13 13-13 0-13 13 0-13-13-13 13 0 13-13M455 37q0 9 9 9-9 0-9 9 0-9-9-9 9 0 9-9" />
        <circle cx="155" cy="67" r="2" />
        <circle cx="52" cy="212" r="2" />
        <circle cx="508" cy="104" r="2.5" />
      </g>
      <path
        d="M57 248L301 135 543 248V296L476 329 450 323 450 353 380 385 355 381 355 409 300 437 221 400 221 374 196 387 121 352 121 329 100 337 57 315Z"
        fill="url(#story-rock)"
      />
      <path d="M300 362L543 248V296L476 329 450 323V353L380 385 355 381V409L300 437Z" fill="#011b20" />
      <path d="M57 277L300 391 543 277M57 283L300 397 543 283" fill="none" stroke="#42edc3" strokeOpacity=".55" />
      <path d="M57 248L300 362 543 248V265L300 379 57 265Z" fill="#148568" />
      <path d="M300 362L543 248V265L300 379Z" fill="#055e53" />
      <path d="M57 248L300 134 543 248 300 362Z" fill="url(#story-grass)" stroke="#a0f7b1" />
      <path d="M112 241L276 170 478 239 329 322Z" fill="#105f52" opacity=".5" />
      <path d="M242 273L291 289 218 324 180 306Z" fill="#dbefc1" />
      <path d="M213 291L259 305M198 299L242 314" stroke="#60a990" strokeWidth="3" />
      <use href="#story-pine" transform="translate(178 202) scale(1.28)" />
      <use href="#story-pine" transform="translate(129 223) scale(.83)" />
      <use href="#story-pine" transform="translate(425 205) scale(1.22)" />
      <use href="#story-pine" transform="translate(470 224) scale(.8)" />
      <use href="#story-cube" transform="translate(68 336) scale(.57)" />
      <use href="#story-cube" transform="translate(490 340) scale(.82)" />
    </>
  )
}

function Journal() {
  return (
    <g transform="translate(164 110) skewY(17)">
      <path d="M0 0L62-49H270V132L208 181H0Z" fill="#126b5d" />
      <path d="M208 0L270-49V132L208 181Z" fill="#7ab89a" />
      <path d="M0 0L62-49H270L208 0Z" fill="#cffff0" />
      <rect width="208" height="180" rx="8" fill="#e2ffda" />
      <path d="M19 34H119" stroke="#124d42" strokeWidth="13" />
      <path d="M19 55H185M19 70H154M19 85H173M19 100H124" stroke="#62aa90" strokeWidth="6" />
      <path d="M19 157V116H112V157Z" fill="#5bcaa4" />
      <path d="M19 157L48 129 66 146 85 136 112 157Z" fill="#15665a" />
      {[24, 64, 104, 144, 184].map((x) => (
        <path key={x} d={`M${x} 9q0-42 17-27`} fill="none" stroke="#184e44" strokeWidth="8" strokeLinecap="round" />
      ))}
      <g transform="translate(140 161) rotate(34)">
        <path d="M0 0L-14-38V-207H14V-38Z" fill="#ffdc91" />
        <path d="M0 0L-5-14H5Z" fill="#082920" />
        <path d="M-14-38V-187H14V-38Z" fill="#14b894" />
        <path d="M4-38V-187H14V-38Z" fill="#006558" />
      </g>
    </g>
  )
}

function Campus() {
  return (
    <g>
      <path d="M367 302L447 252V152L367 202Z" fill="#599888" />
      <path d="M157 133L238 83 447 152 367 202Z" fill="#5bd4b0" />
      <g transform="translate(157 133) skewY(18)">
        <path d="M0 0H210V100H0Z" fill="#d4ecc8" />
        <path d="M0 0H210V10H0ZM0 48H210V55H0Z" fill="#29866b" />
        {[10, 36, 150, 176].map((x) => (
          <g key={x}>
            <use href="#story-window" x={x} y="17" />
            <use href="#story-window" x={x} y="64" />
          </g>
        ))}
        <path d="M140-70L169-98V0H140Z" fill="#427f72" />
        <path d="M102-103L131-131 176-97 147-69Z" fill="#269b7b" />
        <path d="M58-69L87-97 131-131 102-103Z" fill="#8cffe0" />
        <path d="M65 100V-70H140V100Z" fill="#86bfa2" />
        <path d="M58-69L102-103 147-69Z" fill="#0b715c" />
        <circle cx="103" cy="-36" r="21" fill="#ecffe5" stroke="#1c7361" strokeWidth="4" />
        <path className="story-hand" d="M103-51V-36" stroke="#123b38" strokeWidth="3" />
        <path d="M103-36L114-28" stroke="#123b38" strokeWidth="4" />
        <path d="M81 100V52A21 21 0 0 1 123 52V100Z" fill="#09483f" />
        <path d="M55 94H151V105H55Z" fill="#d5edc3" />
      </g>
    </g>
  )
}

export default function StoryIllustration() {
  return (
    <svg viewBox="0 0 600 458" className="story-island" aria-hidden="true">
      <Island />
      <Campus />
      <use href="#story-pine" transform="translate(125 267) scale(.64)" />
      <use href="#story-pine" transform="translate(397 290) scale(.87)" />
      <use href="#story-pine" transform="translate(443 282) scale(.55)" />
      <use href="#story-cube" transform="translate(336 315) scale(.65)" />
      <g className="floating-chart">
        <g transform="translate(18 178) scale(.42)">
          <Journal />
        </g>
      </g>
    </svg>
  )
}
