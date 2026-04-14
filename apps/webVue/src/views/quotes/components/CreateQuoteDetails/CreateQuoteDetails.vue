<script setup lang="ts">
import { ref, computed, type Ref } from 'vue'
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
import {
  parseDate,
  getLocalTimeZone,
  CalendarDate,
  today,
  type DateValue,
} from '@internationalized/date'
import { cn } from '@/lib/utils'
import { ChevronDownIcon } from 'lucide-vue-next'

const props = defineProps<{
  form: any
  currencies: any[]
  approvedByOptions: any[]
  clientInput: string
  clientSuggestions: any[]
  showClientDropdown: boolean
  clientLoading: boolean
  clientLocked: boolean
  errors: any
}>()

const emit = defineEmits<{
  (e: 'update:form', value: any): void
  (e: 'client-input', value: string): void
  (e: 'client-focus', event: FocusEvent): void
  (e: 'client-blur', event: FocusEvent): void
  (e: 'select-client', suggestion: any): void
  (e: 'cancel-client'): void
}>()

const calendarDate = ref(today(getLocalTimeZone())) as Ref<DateValue>
const isCalendarOpen = ref(false)
const defaultCalendarPlaceholder = today(getLocalTimeZone())

function handleClientInput(val: string | number) {
  emit('client-input', String(val))
}

function handleDateSelect(value: DateValue | undefined) {
  if (!value) {
    return
  }
  calendarDate.value = value
  isCalendarOpen.value = false
}
</script>

<template>
  <Card class="bg-black border-[#0099ff]/15 rounded-xl overflow-hidden">
    <CardHeader class="p-6 pb-4">
      <CardTitle class="text-white text-lg font-medium">Quote details</CardTitle>
      <CardDescription class="text-[#a6a6a6] text-xs">
        Core information used to create the quote
      </CardDescription>
    </CardHeader>

    <CardContent class="p-6 space-y-6">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- Author -->
        <div class="space-y-1.5">
          <label class="text-[#a6a6a6] text-xs font-medium block">Author</label>
          <Input
            v-model="form.author"
            type="text"
            placeholder="Who is creating this quote?"
            disabled
            class="bg-[#090909] border-white/10 text-white focus:ring-[#0099ff] focus:border-[#0099ff]"
          />
          <p v-if="errors.author" class="text-red-400 text-[10px]">Author is required.</p>
        </div>

        <!-- Creation Date -->
        <div class="space-y-1.5">
          <label class="text-[#a6a6a6] text-xs font-medium block">Creation date</label>
          <Popover v-model:open="isCalendarOpen">
            <PopoverTrigger as-child>
              <Button
                id="date-picker"
                variant="outline"
                class="w-full justify-between text-left font-normal bg-[#090909] border-white/10 text-white hover:bg-white/5 focus:ring-[#0099ff] focus:border-[#0099ff]"
              >
                {{
                  calendarDate
                    ? calendarDate.toDate(getLocalTimeZone()).toLocaleDateString()
                    : 'Select date'
                }}
                <ChevronDownIcon />
              </Button>
            </PopoverTrigger>
            <PopoverContent
              class="bg-[#090909] border-white/10 text-white w-auto overflow-hidden p-0"
              align="start"
            >
              <Calendar
                :model-value="calendarDate"
                @update:model-value="handleDateSelect"
                :defaultPlaceholder="defaultCalendarPlaceholder"
              />
            </PopoverContent>
          </Popover>
          <p v-if="errors.createdAt" class="text-red-400 text-[10px]">Creation date is required.</p>
        </div>

        <!-- Currency -->
        <div class="space-y-1.5">
          <label class="text-[#a6a6a6] text-xs font-medium block">Currency</label>
          <Select v-model="form.currency">
            <SelectTrigger
              class="bg-[#090909] border-white/10 text-white focus:ring-[#0099ff] focus:border-[#0099ff]"
            >
              <SelectValue placeholder="Select currency" />
            </SelectTrigger>
            <SelectContent class="bg-[#090909] border-white/10 text-white">
              <SelectItem
                v-for="cur in currencies"
                :key="cur.value"
                :value="cur.value"
                class="focus:bg-[#0099ff]/20 focus:text-white"
              >
                {{ cur.label }}
              </SelectItem>
            </SelectContent>
          </Select>
          <p v-if="errors.currency" class="text-red-400 text-[10px]">Currency is required.</p>
        </div>

        <!-- Approved By -->
        <div class="space-y-1.5">
          <label class="text-[#a6a6a6] text-xs font-medium block">Approved by</label>
          <Select v-model="form.approvedBy">
            <SelectTrigger
              class="bg-[#090909] border-white/10 text-white focus:ring-[#0099ff] focus:border-[#0099ff]"
            >
              <SelectValue placeholder="Select approver" />
            </SelectTrigger>
            <SelectContent class="bg-[#090909] border-white/10 text-white">
              <SelectItem
                v-for="opt in approvedByOptions"
                :key="opt.value"
                :value="opt.value"
                class="focus:bg-[#0099ff]/20 focus:text-white"
              >
                {{ opt.label }}
              </SelectItem>
            </SelectContent>
          </Select>
          <p v-if="errors.approvedBy" class="text-red-400 text-[10px]">Approver is required.</p>
        </div>

        <!-- Client Company -->
        <div class="space-y-1.5 md:col-span-2">
          <div class="flex items-center justify-between">
            <label class="text-[#a6a6a6] text-xs font-medium block">Client company</label>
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
              class="bg-[#090909] border-white/10 text-white focus:ring-[#0099ff] focus:border-[#0099ff]"
            />
            <div
              v-if="showClientDropdown && !clientLocked"
              class="absolute z-50 w-full mt-1 bg-[#090909] border border-white/10 rounded-lg shadow-2xl max-h-60 overflow-y-auto"
            >
              <div v-if="clientLoading" class="p-4 text-center text-xs text-[#a6a6a6]">
                <i class="pi pi-spin pi-spinner mr-2" />
                Searching suggestions...
              </div>
              <template v-else>
                <button
                  v-for="suggestion in clientSuggestions"
                  :key="suggestion.id"
                  @mousedown.prevent="() => $emit('select-client', suggestion)"
                  class="w-full text-left px-4 py-2 text-sm text-white hover:bg-[#0099ff]/20 transition-colors border-b border-white/5 last:border-b-0"
                >
                  {{ suggestion.companyName }}
                </button>
                <div
                  v-if="clientSuggestions.length === 0"
                  class="p-4 text-center text-xs text-[#a6a6a6]"
                >
                  No suggestions found.
                </div>
              </template>
            </div>
          </div>
          <p v-if="errors.companyName" class="text-red-400 text-[10px]">The client is required.</p>
        </div>
      </div>
    </CardContent>
  </Card>
</template>
