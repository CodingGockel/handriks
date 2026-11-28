<script setup>
import { ref, onMounted } from "vue";
import Snowflakes from './components/Snowflakes.vue';
import Adventcalendar from './components/Adventcalendar.vue';
import Background from './components/Background.vue';

//Weihnachten140978
const PASSWORD_HASH = "166dbd287c55796da38e1b1f7e118f2f9093ce537b1b9d6cd0e7f6f9ed1cf0c7";

const inputPassword = ref("");
const authenticated = ref(false);

async function hashString(str) {
  const enc = new TextEncoder().encode(str);
  const buf = await crypto.subtle.digest("SHA-256", enc);
  return Array.from(new Uint8Array(buf))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}

async function checkPassword() {
  const hash = await hashString(inputPassword.value);
  if (hash === PASSWORD_HASH) {
    authenticated.value = true;
    sessionStorage.setItem("advent_calendar_auth", "true");
  } else {
    alert("Falsches Passwort");
  }
}

onMounted(() => {
  const stored = sessionStorage.getItem("advent_calendar_auth");
  if (stored === "true") {
    authenticated.value = true;
  }
});
</script>

<template>
  <div class="relative min-h-screen overflow-hidden">
    <Background />
    <Snowflakes />

    <div class="relative z-10">

      <div
        v-if="!authenticated"
        class="min-h-screen flex flex-col items-center justify-center px-6"
      >
        <div
          class="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 flex flex-col gap-4 w-full max-w-sm shadow-lg"
        >
          <h2 class="text-white text-xl font-semibold text-center mb-2">
            Bitte Passwort eingeben
          </h2>

          <input
            type="password"
            v-model="inputPassword"
            @keyup.enter="checkPassword"
            placeholder="Passwort"
            class="w-full px-4 py-3 rounded-xl bg-white/20 text-white placeholder-white/60 
                  border border-white/30 focus:outline-none focus:border-white/60 
                  backdrop-blur-md transition-all"
          />

          <button
            @click="checkPassword"
            class="w-full py-3 rounded-xl bg-white/20 text-white font-medium 
                  border border-white/30 hover:bg-white/30 transition-all 
                  backdrop-blur-md"
          >
            Weiter
          </button>
        </div>
      </div>

      <div v-else>
        <Adventcalendar />
      </div>

    </div>
  </div>
</template>

<style scoped>
</style>

