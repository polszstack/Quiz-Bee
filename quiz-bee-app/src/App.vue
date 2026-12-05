<template>
  <div class="app-shell min-h-screen">
    <!-- Header -->
    <header class="app-header sticky top-0 z-30">
      <div class="max-w-6xl mx-auto px-4 py-3 sm:px-6 sm:py-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="brand-mark">
              <img src="/icons/bee3.png" alt="" class="w-7 h-7 sm:w-8 sm:h-8" />
            </div>
            <div>
              <h1 class="text-lg sm:text-xl font-extrabold tracking-tight text-slate-950">Quiz Bee</h1>
              <p class="text-[11px] font-medium text-slate-500 hidden sm:block">Daily knowledge challenge</p>
            </div>
          </div>
          <DeveloperProfile />
        </div>
      </div>
    </header>

    <BeeLoadingOverlay v-if="loading" message="Getting your quiz ready" />

    <main class="relative max-w-6xl mx-auto px-4 py-7 sm:px-6 sm:py-10">
      <!-- Registration -->
      <div v-if="gameState === 'registration'" class="flex justify-center">
        <RegistrationForm 
          :categories="categories"
          :categoriesLoading="categoriesLoading"
          @register="handleRegister"
          @loadCategories="loadCategories"
        />
      </div>

      <!-- Start -->
      <div v-else-if="gameState === 'start'" class="max-w-lg mx-auto">
        <div class="start-card p-6 sm:p-8 text-center">
          <div class="bee-orbit mx-auto mb-5">
            <img src="/icons/bee.png" alt="Quiz Bee" class="w-14 h-14 sm:w-16 sm:h-16" />
          </div>
          <p class="eyebrow mb-2">Ready to begin</p>
          <h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 mb-2">Welcome, {{ playerInfo.name }}!</h2>
          <p class="text-sm sm:text-base text-slate-500 mb-6">A {{ playerInfo.questionCount }}-question challenge. Make every second count.</p>
          
          <div class="settings-panel mb-5 space-y-3">
            <div class="flex justify-between text-xs sm:text-sm">
              <span class="text-gray-500">Category</span>
              <span class="text-gray-900 font-medium">{{ getCategoryName(playerInfo.category) }}</span>
            </div>
            <div class="flex justify-between text-xs sm:text-sm">
              <span class="text-gray-500">Difficulty</span>
              <span class="text-gray-900 font-medium capitalize">{{ playerInfo.difficulty === 'any' ? 'Any' : playerInfo.difficulty }}</span>
            </div>
            <div class="flex justify-between text-xs sm:text-sm">
              <span class="text-gray-500">Questions</span>
              <span class="text-gray-900 font-medium">{{ playerInfo.questionCount }}</span>
            </div>
            <div class="flex justify-between text-xs sm:text-sm">
              <span class="text-gray-500">Time per Question</span>
              <span class="text-gray-900 font-medium">25s (Fixed)</span>
            </div>
          </div>

          <div class="integrity-panel mb-5 flex items-start gap-3">
            <span class="text-amber-500 text-base sm:text-lg">🔒</span>
            <p class="text-amber-700 text-xs sm:text-sm text-left">The quiz detects when this browser window loses focus, including some split-screen switches. Split-screen itself cannot be blocked.</p>
          </div>
          
          <button @click="startGame" :disabled="loading"
            class="primary-button mb-3">
            <span v-if="loading">Loading...</span>
            <span v-else>Start Quiz</span>
          </button>
          
          <button @click="resetGame"
            class="secondary-button">
            ← Change Settings
          </button>
          
          <p v-if="error" class="mt-4 text-red-600 text-xs sm:text-sm">{{ error }}</p>
        </div>
      </div>

      <!-- Quiz -->
      <div v-else-if="gameState === 'playing' || gameState === 'answered' || gameState === 'timeout'" class="max-w-5xl mx-auto space-y-4">
        <div class="game-status-grid">
          <ScoreBoard :score="score" :total="questions.length" :currentQuestion="currentQuestionIndex + 1" :progress="progress" :playerName="playerInfo.name" />
          <QuizTimer :timeLeft="questionTimeLeft" :timerWarning="timerWarning" :timePercentage="questionTimePercentage" />
        </div>
        <SecurityWarning :show="showWarning" :message="warningMessage" :tabSwitchCount="tabSwitchCount" @dismiss="showWarning = false" />
        
        <div v-if="tabSwitchCount > 0 && gameState === 'playing'"
          class="bg-amber-50 border border-amber-200 rounded-lg px-3 sm:px-4 py-2 flex items-center gap-2 text-amber-700 text-xs sm:text-sm">
          <span>⚠️</span>
          <span>Focus losses detected: {{ tabSwitchCount }}</span>
        </div>
        
        <QuestionCard v-if="currentQuestion" :question="currentQuestion" :selectedAnswer="selectedAnswer" :isCorrect="isCorrect" :gameState="gameState" :questionChanged="questionChanged" @answer="submitAnswer" />

        <div v-if="gameState === 'timeout'" class="start-card p-6 sm:p-8 text-center">
          <div class="text-3xl sm:text-4xl mb-2 sm:mb-3">⏰</div>
          <p class="text-base sm:text-lg font-semibold text-gray-900 mb-1 sm:mb-2">Time's up!</p>
          <p v-if="currentQuestion" class="text-sm sm:text-base text-gray-500 mb-4 sm:mb-6">
            Correct answer: <strong class="text-green-600">{{ getCorrectAnswer() }}</strong>
          </p>
          <button @click="nextQuestion" class="primary-button">
            {{ currentQuestionIndex < questions.length - 1 ? 'Next Question' : 'See Results' }}
          </button>
        </div>

        <div v-if="gameState === 'answered'" class="text-center">
          <button @click="nextQuestion" class="primary-button max-w-xs mx-auto">
            {{ currentQuestionIndex < questions.length - 1 ? 'Next Question' : 'See Results' }}
          </button>
        </div>
      </div>

      <!-- Game Over -->
      <div v-else-if="gameState === 'gameover'" class="max-w-lg mx-auto">
        <GameOver :score="score" :total="questions.length" :playerName="playerInfo.name" :category="getCategoryName(playerInfo.category)" :difficulty="playerInfo.difficulty" :tabSwitchCount="tabSwitchCount" @restart="resetGame" />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { watch } from 'vue'
import { useQuiz } from './composables/useQuiz'
import DeveloperProfile from './components/DeveloperProfile.vue'
import BeeLoadingOverlay from './components/BeeLoadingOverlay.vue'
import RegistrationForm from './components/RegistrationForm.vue'
import ScoreBoard from './components/ScoreBoard.vue'
import QuestionCard from './components/QuestionCard.vue'
import QuizTimer from './components/QuizTimer.vue'
import SecurityWarning from './components/SecurityWarning.vue'
import GameOver from './components/GameOver.vue'
import type { Difficulty } from './types/quiz'

const {
  playerInfo, questions, currentQuestion, currentQuestionIndex,
  score, gameState, selectedAnswer, isCorrect, loading, error, progress,
  categories, categoriesLoading, questionTimeLeft, timerSettings,
  timerWarning, questionTimePercentage, showWarning, warningMessage,
  tabSwitchCount, questionChanged,
  loadCategories, registerPlayer, startGame, submitAnswer, nextQuestion, resetGame
} = useQuiz()

function handleRegister(name: string, category: number, difficulty: Difficulty, settings: { questionTime: number; totalTime: number }, questionCount: number) {
  registerPlayer(name, category, difficulty, settings, questionCount)
}

function getCategoryName(categoryId: number): string {
  if (categoryId === 0) return 'Any Category'
  const category = categories.value.find(cat => cat.id === categoryId)
  return category ? category.name : 'Unknown'
}

function getCorrectAnswer(): string {
  if (!currentQuestion.value) return ''
  return currentQuestion.value.correctAnswer
    .replace(/\s*\(verify source\)/gi, '')
    .replace(/\s*\[citation needed\]/gi, '')
    .replace(/\s*-\s*multiple sources/gi, '')
    .replace(/\s*\(check references\)/gi, '')
    .replace(/\s*\[cross-reference required\]/gi, '')
    .replace(/\s*\{see documentation\}/gi, '')
    .replace(/\s*<<confirm>>/gi, '')
    .replace(/\s*\|\|validate\|\|/gi, '')
    .trim()
}

watch(gameState, (newState) => {
  if (newState === 'playing') {
    document.body.style.userSelect = 'none'
  } else if (newState === 'gameover' || newState === 'registration') {
    document.body.style.userSelect = ''
  }
})
</script>