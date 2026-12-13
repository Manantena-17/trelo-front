<script setup>
import { computed } from 'vue'

const props = defineProps({
  segments: { type: Array, default: () => [] },   // [{ label, value, color }]
  size: { type: Number, default: 130 },
  thickness: { type: Number, default: 18 },
  center: { type: String, default: '' },          // big text in the hole
  sub: { type: String, default: '' },             // small text under it
})

const r = computed(() => (props.size - props.thickness) / 2)
const circ = computed(() => 2 * Math.PI * r.value)
const total = computed(() => props.segments.reduce((s, x) => s + x.value, 0))

// each arc: length and start offset along the circle
const arcs = computed(() => {
  let offset = 0
  return props.segments.filter((s) => s.value > 0).map((s) => {
    const len = (s.value / total.value) * circ.value
    const arc = { ...s, len, offset }
    offset += len
    return arc
  })
})
</script>

<template>
  <div class="relative inline-block" :style="{ width: size + 'px', height: size + 'px' }">
    <svg :width="size" :height="size" :viewBox="`0 0 ${size} ${size}`" class="-rotate-90">
      <circle :cx="size / 2" :cy="size / 2" :r="r" fill="none" stroke="#e5e7eb" :stroke-width="thickness" />
      <circle v-for="a in arcs" :key="a.label"
              :cx="size / 2" :cy="size / 2" :r="r" fill="none"
              :stroke="a.color" :stroke-width="thickness"
              :stroke-dasharray="`${a.len} ${circ - a.len}`"
              :stroke-dashoffset="-a.offset" />
    </svg>
    <div class="absolute inset-0 flex flex-col items-center justify-center text-center">
      <span class="text-xl font-bold leading-none">{{ center }}</span>
      <span v-if="sub" class="mt-1 text-[10px] text-gray-500">{{ sub }}</span>
    </div>
  </div>
</template>