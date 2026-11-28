<script setup lang="ts">
import type { ProjectVisual } from '~/data/portfolio'
defineProps<{ kind: ProjectVisual }>()
</script>

<template>
  <div class="project-visual" :class="'project-visual-' + kind" aria-hidden="true">
    <span class="concept-label">CONCEPT VISUAL</span>
    <div v-if="kind === 'workflow'" class="workflow-art">
      <div class="workflow-line" />
      <div class="workflow-node node-submit"><span class="mini-icon"><AppIcon name="plus" :size="16" /></span><span>Submission</span><i /></div>
      <div class="workflow-node node-review"><span class="mini-icon"><AppIcon name="layers" :size="16" /></span><span>In review</span><span class="mini-badge">HR</span></div>
      <div class="workflow-node node-approved"><span class="mini-icon"><AppIcon name="check" :size="16" /></span><span>Approved</span><i /></div>
      <span class="workflow-caption">A place for every decision.</span>
    </div>
    <svg v-else-if="kind === 'fleet'" class="fleet-art" viewBox="0 0 580 300" fill="none">
      <path d="M-20 60h620M-20 130h620M-20 210h620M85-20v340M180-20v340M295-20v340M410-20v340M505-20v340" stroke="#3c4640" stroke-width="1" />
      <path d="m-10 270 170-170L230 0m70 310L550 60M0 175h125l90 90h365" stroke="#4a554d" stroke-width="14" />
      <path d="m-10 270 170-170L230 0m70 310L550 60M0 175h125l90 90h365" stroke="#242e28" stroke-width="10" />
      <path d="M85 65v65h210v80h115V90h75" stroke="#b6d69b" stroke-width="3" stroke-linejoin="round" stroke-dasharray="7 5" class="route-path" />
      <circle cx="85" cy="65" r="13" fill="#27392b" stroke="#b6d69b" /><circle cx="85" cy="65" r="4" fill="#c5e1af" />
      <circle cx="295" cy="157" r="22" fill="#b6d69b" fill-opacity=".12" /><circle cx="295" cy="157" r="12" fill="#c5e1af" /><path d="m295 151 5 10-5-2-5 2z" fill="#263c25" />
      <circle cx="485" cy="90" r="13" fill="#27392b" stroke="#b6d69b" /><circle cx="485" cy="90" r="4" fill="#c5e1af" />
      <rect x="323" y="145" width="119" height="34" rx="6" fill="#17271c" stroke="#5d7257" />
      <text x="340" y="167" fill="#cee2be" font-size="12" font-family="monospace">In sync. Live.</text>
    </svg>
    <div v-else-if="kind === 'query'" class="query-art">
      <div class="query-window">
        <div class="query-top"><span class="window-dots"><i /><i /><i /></span><span>query builder</span><AppIcon name="code" :size="14" /></div>
        <div class="query-row"><span class="query-keyword">FROM</span><span>transactions</span></div>
        <div class="query-row"><span class="query-keyword">WHERE</span><span class="query-token">type</span><span class="query-equals">=</span><span class="query-value">“loan”</span></div>
        <div class="query-row"><span class="query-keyword">AND</span><span class="query-token">status</span><span class="query-equals">=</span><span class="query-value">“active”</span></div>
        <div class="query-footer"><span class="query-dot" /><span>Complex data. Clear answers.</span></div>
      </div>
    </div>
    <div v-else-if="kind === 'adblock'" class="adblock-art">
      <div class="adblock-browser">
        <div class="adblock-toolbar"><span class="window-dots"><i /><i /><i /></span><span>A quieter page</span></div>
        <div class="adblock-page">
          <span class="adblock-heading">Room to focus.</span>
          <div class="adblock-copy"><i /><i /><i /></div>
          <div class="adblock-removed"><AppIcon name="close" :size="16" /><span>Ad element removed</span></div>
        </div>
      </div>
      <div class="adblock-popup">
        <strong>Fun Ad Blocker</strong>
        <div class="adblock-state"><span>Enabled</span><span class="adblock-toggle" /></div>
        <span class="adblock-caption">Less clutter. More focus.</span>
      </div>
    </div>
    <div v-else class="commerce-art">
      <div class="commerce-orbit orbit-one" /><div class="commerce-orbit orbit-two" />
      <div class="shopping-bag"><div class="bag-handle" /><span class="bag-star">✳</span></div>
      <div class="payment-pill"><span class="payment-check"><AppIcon name="check" :size="13" /></span>Payment received</div>
      <span class="commerce-label">A seamless next step.</span>
    </div>
  </div>
</template>

<style scoped>
.project-visual-adblock { background: radial-gradient(ellipse at center, #354438, #202c25); }
.adblock-art { height: 100%; position: relative; display: flex; align-items: center; justify-content: center; padding: 45px 24px 35px; }
.adblock-browser { width: min(400px, 90%); border: 1px solid #63765c; background: var(--surface); border-radius: 8px; overflow: hidden; transform: rotate(-3deg); box-shadow: 8px 12px 0 #101c1544; }
.adblock-toolbar { display: flex; align-items: center; gap: 18px; padding: 10px 14px; border-bottom: 1px solid var(--line); font: .75rem monospace; color: var(--muted); }
.adblock-page { padding: 18px 20px 24px; }
.adblock-heading { font-family: var(--heading); font-size: 1.2rem; color: var(--ink); }
.adblock-copy { display: grid; gap: 7px; margin-top: 13px; width: 55%; }
.adblock-copy i { height: 4px; background: #718269; border-radius: 3px; }
.adblock-copy i:last-child { width: 65%; }
.adblock-removed { display: flex; align-items: center; gap: 7px; border: 1px dashed #6e7b61; border-radius: 4px; width: fit-content; padding: 7px 9px; margin-top: 15px; color: var(--accent); font-size: .75rem; }
.adblock-popup { position: absolute; right: 22px; bottom: 24px; width: 182px; padding: 17px; border: 1px solid #899d72; border-radius: 8px; background: #263622; box-shadow: 0 12px 24px #0a150b55; transform: rotate(3deg); }
.adblock-popup strong { display: block; font: 550 .9375rem var(--heading); color: var(--ink); }
.adblock-state { display: flex; align-items: center; justify-content: space-between; margin-block: 12px; color: var(--sage); font-size: .8125rem; }
.adblock-toggle { width: 31px; height: 18px; border-radius: 12px; padding: 3px; background: var(--sage); }
.adblock-toggle::after { content: ''; display: block; width: 12px; height: 12px; border-radius: 50%; background: #263622; margin-left: auto; }
.adblock-caption { display: block; color: #c2cfb7; font-size: .75rem; line-height: 1.5; }
</style>
