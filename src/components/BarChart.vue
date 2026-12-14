<script setup>
import { computed } from 'vue'

const props = defineProps({
  items: { type: Array, default: () => [] },   // [{ label, value, color }]
  suffix: { type: String, default: '' },
  max: { type: Number, default: 0 },           // 0 = largest value
})

const top = computed(() => props.max || Math.max(1, ...props.items.map((i) => i.value)))
const pct = (v) => Math.round((v / top.value) * 100)
</script>

<template>
  <div class="space-y-2">
    <div v-for="i in items" :key="i.label">
      <div class="mb-0.5 flex justify-between text-xs">
        <span class="truncate pr-2">{{ i.label }}</span>
        <span class="font-semibold">{{ i.value }}{{ suffix }}</span>
      </div>
      <div class="h-3 rounded bg-gray-100">
        <div class="h-3 rounded transition-all" :style="{ width: pct(i.value) + '%', background: i.color || '#3b82f6' }"></div>
      </div>
    </div>
    <p v-if="!items.length" class="text-sm text-gray-400">No data.</p>
  </div>
</template>