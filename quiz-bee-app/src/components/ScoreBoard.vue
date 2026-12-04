<template>
  <div class="status-card p-4 sm:p-5">
    <div class="flex items-center justify-between mb-3">
      <div class="flex items-center gap-2">
        <div class="status-avatar">
          <span>{{ playerName.charAt(0).toUpperCase() }}</span>
        </div>
        <div>
          <p class="text-[10px] font-bold uppercase tracking-widest text-slate-400">Player</p>
          <p class="text-slate-950 font-bold text-sm truncate max-w-28 sm:max-w-48">{{ playerName }}</p>
        </div>
      </div>
      <div class="flex items-center gap-5 sm:gap-8">
        <div class="text-right">
          <p class="text-[10px] font-bold uppercase tracking-widest text-slate-400">Score</p>
          <p class="text-lg font-extrabold text-slate-950">{{ score }}<span class="text-slate-400">/{{ total }}</span></p>
        </div>
        <div class="text-right">
          <p class="text-[10px] font-bold uppercase tracking-widest text-slate-400">Question</p>
          <p class="text-lg font-extrabold text-slate-950">{{ currentQuestion }}<span class="text-slate-400">/{{ total }}</span></p>
        </div>
      </div>
    </div>
    
    <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
      <div 
        class="h-full bg-amber-400 rounded-full transition-all duration-500 ease-out"
        :style="{ width: progress + '%' }"
      ></div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  score: number
  total: number
  currentQuestion: number
  progress: number
  playerName: string
}>()
</script>