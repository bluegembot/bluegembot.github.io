<template>
  <div v-if="visible" class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content" role="dialog" aria-modal="true" aria-labelledby="tracking-title">
      <div class="modal-header">
        <h3 id="tracking-title">CSFloat tracking</h3>
        <button class="close-btn" aria-label="Close" @click="$emit('close')">&times;</button>
      </div>
      <div class="modal-body">
        <p v-if="enabled">
          CSFloat tracking is enabled. To stop alerts for a skin, remove it from your tracked skins.
        </p>
        <p v-else>Enable CSFloat tracking to get alerts for matching listings.</p>
      </div>
      <div class="modal-footer">
        <button class="cancel-btn" @click="$emit('close')">
          {{ enabled ? 'Close' : 'Cancel' }}
        </button>
        <button v-if="!enabled" class="save-btn" :disabled="isLoading" @click="$emit('save')">
          {{ isLoading ? 'Enabling…' : 'Enable CSFloat tracking' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ visible: boolean; enabled: boolean; isLoading: boolean }>()
defineEmits(['close', 'save'])
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background: var(--color-background-mute);
  border-radius: var(--radius-lg);
  width: 90%;
  max-width: 500px;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  border: 3px solid var(--accent-color);
  animation: modalSlideIn 0.3s ease-out;
}

@keyframes modalSlideIn {
  from {
    opacity: 0;
    transform: scale(0.9) translateY(-20px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid var(--accent-color);
}

.modal-header h3 {
  margin: 0;
  color: var(--text-light);
  font-size: 22px;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: var(--text-light);
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-lg);
  transition: background-color 0.2s ease;
}

.close-btn:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.modal-body {
  padding: 20px;
}

.modal-body p {
  color: var(--text-light);
  font-size: 16px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px;
  border-top: 1px solid var(--accent-color);
}

.cancel-btn {
  padding: 8px 16px;
  background-color: #6c757d;
  color: white;
  border: none;
  border-radius: var(--radius-lg);
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
}

.cancel-btn:hover {
  background-color: #545b62;
  transform: translateY(-1px);
}

.save-btn {
  padding: 8px 16px;
  background-color: var(--accent-color);
  color: var(--accent-ink);
  border: none;
  border-radius: var(--radius-lg);
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
}

.save-btn:hover:not(:disabled) {
  opacity: 0.8;
  transform: translateY(-1px);
}

.save-btn:disabled {
  background-color: #6c757d;
  cursor: not-allowed;
  opacity: 0.6;
}

/* Responsive design for mobile */
@media (max-width: 768px) {
  .modal-content {
    margin: 0.5rem;
    width: calc(100% - 1rem);
  }

  .modal-header h3 {
    font-size: 18px;
  }

  .modal-footer {
    flex-direction: column;
    gap: 8px;
  }

  .cancel-btn,
  .save-btn {
    width: 100%;
  }
}
</style>
