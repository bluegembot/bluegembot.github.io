<script setup lang="ts">
import { ref } from 'vue'

const DISMISS_KEY = 'skinportNoticeDismissed'

const isVisible = ref(sessionStorage.getItem(DISMISS_KEY) !== 'true')

function dismiss() {
  isVisible.value = false
  sessionStorage.setItem(DISMISS_KEY, 'true')
}
</script>

<template>
  <div v-if="isVisible" class="site-notification-banner" role="alert">
    <span class="site-notification-text">
      CSFloat tracking is now free.
      <a
        class="site-notification-link"
        href="https://www.youtube.com/watch?v=gY0V50BC3ok"
        target="_blank"
        rel="noopener noreferrer"
        >Watch the update ↗</a
      >
    </span>
    <button
      class="site-notification-close"
      type="button"
      aria-label="Dismiss notification"
      @click="dismiss"
    >
      &times;
    </button>
  </div>
</template>

<style scoped>
.site-notification-banner {
  position: relative;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 7px 36px;
  background: var(--surface-hi);
  color: #fff;
  text-align: center;
  font-size: 13px;
}

.site-notification-text {
  max-width: 60ch;
}

.site-notification-link {
  display: inline-block;
  margin-left: 6px;
  color: var(--accent);
  font-weight: 700;
  text-decoration: none;
}

.site-notification-link:hover {
  opacity: 0.8;
}

.site-notification-close {
  position: absolute;
  right: 2px;
  top: 50%;
  transform: translateY(-50%);
  background: none !important;
  border: none !important;
  color: #fff !important;
  font-size: 22px !important;
  line-height: 1;
  cursor: pointer;
  padding: 0 0.5rem;
}

.site-notification-close:hover {
  opacity: 0.8;
}

@media (max-width: 600px) {
  .site-notification-banner {
    padding: 6px 26px;
    font-size: 12px;
  }
}
</style>
