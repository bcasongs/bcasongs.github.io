<template>
  <div data-testid="user-auth">
    <div v-if="user" data-testid="user-profile-section">
      <v-list density="compact" bg-color="transparent" class="px-2 pt-2 pb-1">
        <v-list-item
          :title="user.displayName || 'Utilizator'"
          :subtitle="user.email || ''"
          rounded="lg"
          data-testid="user-profile-item"
        >
          <template #prepend>
            <v-avatar size="36" color="secondary">
              <v-img v-if="user.photoURL" :src="user.photoURL" alt="Avatar"></v-img>
              <span v-else class="text-body-2 font-weight-medium">
                {{ user.displayName?.charAt(0) || 'U' }}
              </span>
            </v-avatar>
          </template>
        </v-list-item>
      </v-list>

      <div class="px-3 pb-3 pt-1">
        <v-btn
          block
          variant="tonal"
          color="surface-variant"
          rounded="lg"
          prepend-icon="logout"
          class="text-none"
          data-testid="logout-btn"
          @click="handleSignOut"
        >
          Deconectare
        </v-btn>
      </div>
    </div>

    <v-list v-else nav density="comfortable" bg-color="transparent" class="pa-2">
      <v-list-item
        prepend-icon="account_circle"
        title="Autentificare"
        rounded="lg"
        data-testid="login-btn"
        @click="handleLogin"
      ></v-list-item>
    </v-list>

    <v-snackbar v-model="snackbar" :timeout="3000" color="error" data-testid="snackbar">
      {{ errorMsg }}
      <template #actions>
        <v-btn color="white" variant="text" @click="snackbar = false">Close</v-btn>
      </template>
    </v-snackbar>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { useAuth } from '../composables/useAuth';

const emit = defineEmits<{
  'action-complete': [];
}>();

const { user, initializeAuth, signInWithGoogle, logout, loginError } = useAuth();
const snackbar = ref(false);
const errorMsg = ref('');

watch(
  loginError,
  (newError) => {
    if (newError) {
      errorMsg.value = newError;
      snackbar.value = true;
    }
  },
  { immediate: true }
);

onMounted(() => {
  initializeAuth();
});

const handleLogin = async () => {
  try {
    await signInWithGoogle();
    emit('action-complete');
  } catch {
    errorMsg.value = loginError.value;
    snackbar.value = true;
  }
};

const handleSignOut = async () => {
  await logout();
  emit('action-complete');
};
</script>
