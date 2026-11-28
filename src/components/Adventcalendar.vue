<template>
  <div
    class="grid [grid-template-columns:repeat(2,8rem)] lg:[grid-template-columns:repeat(6,8rem)] auto-rows-[10rem] gap-6 p-6 justify-center"
  >
    <Door
      v-for="door in doors"
      :key="door.day"
      :day="door.day"
      :content="door"
      :active-month="activeMonth"
      :reset-key="modalCloseTick"
      @open="openDoor"
    />
  </div>

  <Modal v-if="selectedDoor" :content="selectedDoor" :origin-rect="originRect" @close="closeModal" />
</template>

<script setup>
import { ref } from "vue"
import { doors } from "../data/doors"
import Door from "./Door.vue"
import Modal from "./Modal.vue"

const selectedDoor = ref(null)
const originRect = ref(null)
const modalCloseTick = ref(0) // erhöht sich beim Schließen des Overlays

// Gewünschten Monat setzen (1-12)
const activeMonth = 11

function openDoor(payload) {
  selectedDoor.value = payload.content
  originRect.value = payload.rect
}

function closeModal() {
  selectedDoor.value = null
  originRect.value = null
  modalCloseTick.value++ // triggert das Zuklappen aller Türen
}
</script>