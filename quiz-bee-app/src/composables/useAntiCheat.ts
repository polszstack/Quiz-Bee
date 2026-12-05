import { ref, onMounted, onUnmounted } from 'vue';

export function useAntiCheat() {
  const tabSwitchCount = ref(0);
  const warningMessage = ref('');
  const showWarning = ref(false);
  const isTabActive = ref(true);
  const isActive = ref(false);
  let isAwayFromQuiz = false;

  function handleVisibilityChange() {
    if (document.hidden) {
      handleLeavingQuiz();
    } else {
      handleReturningToQuiz();
    }
  }

  function handleWindowBlur() {
    handleLeavingQuiz();
  }

  function handleWindowFocus() {
    if (!document.hidden) handleReturningToQuiz();
  }

  function handleLeavingQuiz() {
    if (!isActive.value || isAwayFromQuiz) return;

    isAwayFromQuiz = true;
    isTabActive.value = false;
    tabSwitchCount.value++;

    if (tabSwitchCount.value === 1) {
      showWarningMessage('⚠️ Focus lost (1/5). The quiz restarts after 5 focus losses.');
    } else if (tabSwitchCount.value === 2) {
      showWarningMessage('⚠️ Focus lost again (2/5).');
    } else if (tabSwitchCount.value === 3) {
      showWarningMessage('⚠️ Focus lost (3/5). Two more focus losses restart the quiz.');
    } else if (tabSwitchCount.value === 4) {
      showWarningMessage('🚫 Final warning (4/5). The next focus loss restarts the quiz.');
    } else if (tabSwitchCount.value >= 5) {
      showWarningMessage('🔄 5 focus losses detected! Restarting quiz...');
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    }
  }

  function handleReturningToQuiz() {
    if (!isAwayFromQuiz) return;

    isAwayFromQuiz = false;
    isTabActive.value = true;
    setTimeout(() => { showWarning.value = false; }, 3000);
  }

  function showWarningMessage(message: string) {
    warningMessage.value = message;
    showWarning.value = true;
  }

  function resetAntiCheat() {
    tabSwitchCount.value = 0;
    warningMessage.value = '';
    showWarning.value = false;
    isTabActive.value = true;
    isActive.value = false;
    isAwayFromQuiz = false;
  }

  function disableAntiCheat() {
    isActive.value = false;
  }

  function enableAntiCheat() {
    isActive.value = true;
  }

  onMounted(() => {
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('focus', handleWindowFocus);
    
    document.addEventListener('copy', (e) => {
      e.preventDefault();
      showWarningMessage('🚫 Copying is disabled!');
      setTimeout(() => { showWarning.value = false; }, 2000);
    });
    
    document.addEventListener('paste', (e) => {
      e.preventDefault();
    });
    
    document.addEventListener('contextmenu', (e) => {
      e.preventDefault();
    });
    
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && ['c', 'v', 'x', 'p', 'a', 'u'].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === 'F12') e.preventDefault();
    });
  });

  onUnmounted(() => {
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    window.removeEventListener('blur', handleWindowBlur);
    window.removeEventListener('focus', handleWindowFocus);
  });

  return {
    tabSwitchCount,
    warningMessage,
    showWarning,
    isTabActive,
    resetAntiCheat,
    disableAntiCheat,
    enableAntiCheat,
  };
}