<template>
  <div class="hero-visual" aria-hidden="true">
    <div class="visual-topline"><span>IDEA → INTERFACE → IMPACT</span><span class="visual-cross">+</span></div>
    <svg class="architecture-art" viewBox="0 0 520 420" fill="none">
      <defs>
        <linearGradient id="layer-front" x1="80" y1="100" x2="400" y2="300" gradientUnits="userSpaceOnUse">
          <stop stop-color="#ffbb7a" /><stop offset=".45" stop-color="#ff804b" /><stop offset="1" stop-color="#d74422" />
        </linearGradient>
        <linearGradient id="layer-side" x1="110" y1="210" x2="400" y2="300" gradientUnits="userSpaceOnUse">
          <stop stop-color="#9b381e" /><stop offset="1" stop-color="#f76d34" />
        </linearGradient>
        <linearGradient id="layer-dark" x1="100" y1="150" x2="380" y2="360" gradientUnits="userSpaceOnUse">
          <stop stop-color="#363b34" /><stop offset="1" stop-color="#181c18" />
        </linearGradient>
        <filter id="art-shadow" x="-50%" y="-50%" width="200%" height="220%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
      </defs>
      <ellipse cx="253" cy="341" rx="135" ry="26" fill="#000" opacity=".55" filter="url(#art-shadow)" />
      <path d="m32 278 223 128 232-134M32 241l223 128 232-134M32 204l223 128 232-134M32 167l223 128 232-134" stroke="#3b4137" stroke-opacity=".4" stroke-dasharray="2 6" />
      <g class="art-layer art-layer-bottom">
        <path d="m104 266 150-86 154 88v18l-154 89-150-87z" fill="#171b16" stroke="#4c5545" />
        <path d="m104 266 150-86 154 88-154 89z" fill="url(#layer-dark)" stroke="#5e6755" />
        <path d="m254 357 0 18" stroke="#5e6755" />
        <path d="m212 273 42 24 45-26m-87-11 42 24 45-26m-87-11 42 24 45-26" stroke="#a9b896" stroke-width="3" stroke-linecap="round" />
      </g>
      <g class="art-layer art-layer-middle">
        <path d="m104 204 150-86 154 88v18l-154 89-150-87z" fill="#23291e" stroke="#6c7858" />
        <path d="m104 204 150-86 154 88-154 89z" fill="url(#layer-dark)" stroke="#83936e" />
        <path d="M254 295v18" stroke="#83936e" />
        <path d="m211 207 42-24 45 25-45 26-42-27Z" stroke="#c7d6ac" stroke-width="2" />
        <path d="m231 207 22 13 24-14m-24-23v14" stroke="#c7d6ac" stroke-width="2" />
        <circle cx="253" cy="208" r="4" fill="#c7d6ac" />
      </g>
      <g class="art-layer art-layer-top">
        <path d="m104 132 150-86 154 88v22l-154 89-150-87z" fill="url(#layer-side)" stroke="#ee7845" />
        <path d="m104 132 150-86 154 88-154 89z" fill="url(#layer-front)" stroke="#ffb286" />
        <path d="m123 132 131-75 135 77-135 78z" stroke="#ffddbf" stroke-opacity=".45" />
        <path d="m227 113-27 16 28 16m53-29 28 16-28 16m-16-44-22 58" stroke="#fff2de" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M254 223v22" stroke="#ffb286" stroke-opacity=".8" />
      </g>
      <path d="M374 113h70M127 207H54m320 91h70" stroke="#707668" stroke-width="1" />
      <circle cx="374" cy="113" r="3" fill="#ff9a63" /><circle cx="127" cy="207" r="3" fill="#c3d4a0" /><circle cx="374" cy="298" r="3" fill="#c3d4a0" />
      <text x="410" y="99" fill="#dddcd1" font-size="13" font-family="monospace">UI</text>
      <text x="46" y="194" fill="#bdc5b4" font-size="13" font-family="monospace">API</text>
      <text x="405" y="285" fill="#bdc5b4" font-size="13" font-family="monospace">DATA</text>
      <path d="M40 52h12m-6-6v12m409 300h12m-6-6v12" stroke="#73796a" />
    </svg>
    <div class="visual-bottomline"><span class="visual-code">&lt; / &gt;</span><span>Thoughtful at every layer.</span><span class="visual-cross">+</span></div>
  </div>
</template>
