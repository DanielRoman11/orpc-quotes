<script setup lang="ts">
import { computed, ref } from 'vue'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { type DateValue } from '@internationalized/date'
import { ChevronDownIcon } from 'lucide-vue-next'
import type { CreateQuoteInput, Client as QuoteClient } from '@repo/contract'
import './CreateQuoteDetails.css'

type FormErrors = Record<string, unknown> & {
  itemsFields?: Record<string, string>[]
}

const props = defineProps<{
  form: CreateQuoteInput
  currencies: { label: string; value: string }[]
  clientInput: string
  clientSuggestions: QuoteClient[]
  showClientDropdown: boolean
  clientLoading: boolean
  clientLocked: boolean
  calendarInput: DateValue
  errors: FormErrors
}>()

const emit = defineEmits<{
  (e: 'update:form', value: CreateQuoteInput): void
  (e: 'client-input', value: string): void
  (e: 'client-focus', event: FocusEvent): void
  (e: 'client-blur', event: FocusEvent): void
  (e: 'select-client', suggestion: QuoteClient): void
  (e: 'cancel-client'): void
  (e: 'calendar-input', value: DateValue): void
}>()

const formModel = computed({
  get: () => props.form,
  set: (value: CreateQuoteInput) => {
    emit('update:form', value)
  },
})

const isCalendarOpen = ref(false)

function handleClientInput(val: string | number) {
  emit('client-input', String(val))
}

function handleCalendarInput(value: DateValue | undefined) {
  if (!value) return

  emit('calendar-input', value)
  isCalendarOpen.value = false
}
</script>

<template>
  <Card class="create-quote-details">
    <CardHeader class="create-quote-details__header">
      <CardTitle class="create-quote-details__title">Quote details</CardTitle>
      <CardDescription class="create-quote-details__description">
        Core information used to create the quote
      </CardDescription>
    </CardHeader>

    <CardContent class="create-quote-details__content">
      <div class="create-quote-details__grid">
        <!-- Author -->
        <div class="create-quote-details__field">
          <label class="create-quote-details__label">Author</label>
          <Input
            :model-value="form.author"
            type="text"
            disabled
            class="create-quote-details__input"
          />
          <p v-if="errors.author" class="create-quote-details__error">Author is required.</p>
        </div>

        <!-- Creation Date -->
        <div class="create-quote-details__field">
          <label class="create-quote-details__label">Creation date</label>
          <Popover v-model:open="isCalendarOpen">
            <PopoverTrigger as-child>
              <Button
                id="date-picker"
                variant="outline"
                class="w-full justify-between text-left font-normal bg-[#090909] border-white/10 text-white hover:bg-white/5 focus:ring-[#0099ff] focus:border-[#0099ff] rounded-full"
              >
                {{ calendarInput ?? 'Select date' }}
                <ChevronDownIcon />
              </Button>
            </PopoverTrigger>
            <PopoverContent
              class="bg-[#090909] border-white/10 text-white w-auto overflow-hidden p-0"
              align="start"
            >
              <Calendar
                :model-value="calendarInput"
                @update:model-value="handleCalendarInput"
                :default-value="calendarInput"
              />
            </PopoverContent>
          </Popover>
          <p v-if="errors.createdAt" class="create-quote-details__error">
            Creation date is required.
          </p>
        </div>

        <!-- Currency -->
        <div class="create-quote-details__field">
          <label class="create-quote-details__label">Currency</label>

          <Select v-model="formModel.currency">
            <SelectTrigger class="create-quote-details__select-trigger">
              <SelectValue placeholder="Select currency" />
            </SelectTrigger>

            <SelectContent class="create-quote-details__select-content">
              <SelectItem
                v-for="cur in currencies"
                :key="cur.value"
                :value="cur.value"
                class="create-quote-details__select-item"
              >
                {{ cur.label }}
              </SelectItem>
            </SelectContent>
          </Select>

          <p v-if="errors.currency" class="create-quote-details__error">Currency is required.</p>
        </div>

        <!-- Client Company -->
        <div class="create-quote-details__field md:col-span-2">
          <div class="flex items-center justify-between">
            <label class="create-quote-details__label">Client company</label>
            <Button
              v-if="clientLocked"
              variant="ghost"
              @click="$emit('cancel-client')"
              class="text-[#0099ff] h-auto p-0 text-[10px] hover:bg-transparent hover:underline"
            >
              Clear selection
            </Button>
          </div>
          <div class="relative">
            <Input
              :model-value="clientInput"
              @update:model-value="handleClientInput"
              type="text"
              placeholder="Start typing a company name"
              :disabled="clientLocked"
              @focus="$emit('client-focus', $event)"
              @blur="$emit('client-blur', $event)"
              class="create-quote-details__client-input"
            />
            <div
              v-if="showClientDropdown && !clientLocked"
              class="create-quote-details__client-dropdown"
            >
              <div v-if="clientLoading" class="create-quote-details__client-status">
                <i class="pi pi-spin pi-spinner mr-2" />
                Searching suggestions...
              </div>
              <template v-else>
                <button
                  v-for="suggestion in clientSuggestions"
                  :key="suggestion.id"
                  @mousedown.prevent="() => $emit('select-client', suggestion)"
                  class="create-quote-details__client-suggestion"
                >
                  {{ suggestion.companyName }}
                </button>
                <div
                  v-if="clientSuggestions.length === 0"
                  class="create-quote-details__client-status"
                >
                  No suggestions found.
                </div>
              </template>
            </div>
          </div>
          <p v-if="errors.companyName" class="create-quote-details__error">
            The client is required.
          </p>
        </div>
      </div>
    </CardContent>
  </Card>
</template>
