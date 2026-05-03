<script setup lang="ts">
import { ref, watch } from "vue";
import type { CreateClientInput } from "@repo/contract";

const props = defineProps<{
  show: boolean;
  createClientForm: CreateClientInput;
  createClientLoading: boolean;
  createClientError: string | null;
}>();

const emit = defineEmits<{
  (e: "close"): void;
  (e: "update-form", value: CreateClientInput): void;
  (e: "create-client"): void;
}>();
</script>

<template>
  <div
    v-if="show"
    class="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm"
    @click.self="emit('close')"
  >
    <div
      class="create-quote__dialog-card w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl relative"
    >
      <div
        class="sticky top-0 z-10 flex items-center justify-between p-6 border-b border-white/10 bg-surface/80 backdrop-blur-md"
      >
        <h3 class="text-white text-xl font-medium">Create client</h3>
        <button
          @click="emit('close')"
          class="p-2 text-muted hover:text-white transition-colors"
        >
          <i class="pi pi-times" />
        </button>
      </div>

      <div class="create-quote__dialog-content p-6 space-y-8">
        <div
          class="p-3 rounded-lg bg-primary/10 border border-primary/20 text-primary text-xs text-center"
        >
          Create a new client below. The new client will be created and selected
          for this quote immediately.
        </div>

        <div class="pt-6 border-t border-white/10">
          <div class="mb-6">
            <label class="text-white text-sm font-medium block mb-1">
              Client details
            </label>
            <p class="text-muted text-xs">
              Fill in the necessary information to register the new company.
            </p>
          </div>

          <div class="create-quote__fields-grid gap-4 mb-6">
            <div class="create-quote__field">
              <label class="create-quote__label">Company Name</label>
              <input
                v-model="createClientForm.companyName"
                type="text"
                class="create-quote__input"
                placeholder="New company name"
              />
            </div>
            <div class="create-quote__field">
              <label class="create-quote__label">Email</label>
              <input
                v-model="createClientForm.email"
                type="text"
                class="create-quote__input"
                placeholder="Email"
              />
            </div>
            <div class="create-quote__field">
              <label class="create-quote__label">Contact Person</label>
              <input
                v-model="createClientForm.contact"
                type="text"
                class="create-quote__input"
                placeholder="Contact name"
              />
            </div>
            <div class="create-quote__field">
              <label class="create-quote__label">Phone Number</label>
              <input
                v-model="createClientForm.phoneNumber"
                type="text"
                class="create-quote__input"
                placeholder="Phone"
              />
            </div>
            <div class="create-quote__field">
              <label class="create-quote__label">City</label>
              <input
                v-model="createClientForm.city"
                type="text"
                class="create-quote__input"
                placeholder="City"
              />
            </div>
            <div class="create-quote__field">
              <label class="create-quote__label">Address</label>
              <input
                v-model="createClientForm.address"
                type="text"
                class="create-quote__input"
                placeholder="Address"
              />
            </div>
          </div>

          <p
            v-if="createClientError"
            class="text-red-400 text-xs text-center mb-6"
          >
            {{ createClientError }}
          </p>

          <button
            @click="emit('create-client')"
            :disabled="createClientLoading"
            class="w-full py-3 rounded-full bg-white text-black font-medium hover:bg-white/90 transition-transform active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 button-pill"
          >
            <i class="pi pi-plus text-xs" />
            Create and select client
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
