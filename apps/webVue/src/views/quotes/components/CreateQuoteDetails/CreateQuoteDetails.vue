<script setup lang="ts">
import "./CreateQuoteDetails.css";
import { computed } from "vue";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { getLocalTimeZone } from "@internationalized/date";
import { ChevronDownIcon, PlusIcon, Search } from "lucide-vue-next";
import {
  QuoteStatusLabelSchema,
  QuoteStatusSchema,
  CurrencySchema,
  type CreateQuoteInput,
  type Client as QuoteClient,
  type QuoteStatus,
} from "@repo/contract";
import { formatDateForInput, formatDateForLabel } from "@/utils/common";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";

type FormErrors = Record<string, unknown> & {
  itemsFields?: Record<string, string>[];
};

const props = defineProps<{
  form: CreateQuoteInput;
  clientInput: string;
  clientSuggestions: QuoteClient[];
  showClientDropdown: boolean;
  clientLoading: boolean;
  clientLocked: boolean;
  errors: FormErrors;
}>();

const emit = defineEmits<{
  (e: "update:form", value: CreateQuoteInput): void;
  (e: "client-input", value: string): void;
  (e: "client-focus", event: FocusEvent): void;
  (e: "client-blur", event: FocusEvent): void;
  (e: "select-client", suggestion: QuoteClient): void;
  (e: "cancel-client"): void;
  (e: "open-client-modal"): void;
}>();

const formModel = computed({
  get: () => props.form,
  set: (value: CreateQuoteInput) => {
    emit("update:form", value);
  },
});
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
        <div class="create-quote-details__field col-span-3">
          <label class="create-quote-details__label">Author</label>
          <Input
            :model-value="form.author"
            type="text"
            disabled
            class="create-quote-details__input"
          />
          <p v-if="errors.author" class="create-quote-details__error">
            Author is required.
          </p>
        </div>

        <!-- Creation Date -->
        <div class="create-quote-details__field">
          <label id="createdAt" class="create-quote-details__label"
            >Creation date</label
          >
          <Popover>
            <PopoverTrigger as-child>
              <Button id="createdAt" variant="default" size="lg">
                {{ formatDateForLabel(form.createdAt) }}
                <ChevronDownIcon />
              </Button>
            </PopoverTrigger>

            <PopoverContent align="start">
              <Calendar
                layout="month-and-year"
                :model-value="formatDateForInput(form.createdAt)"
                @update:model-value="
                  (value) =>
                    (formModel.createdAt = value?.toDate(getLocalTimeZone()))
                "
              />
            </PopoverContent>
          </Popover>

          <p v-if="errors.createdAt" class="create-quote-details__error">
            Creation date is required.
          </p>
        </div>

        <!-- Expire Date -->
        <div class="create-quote-details__field">
          <label id="expireDate" class="create-quote-details__label"
            >Expire date</label
          >
          <Popover>
            <PopoverTrigger as-child>
              <Button id="expireDate" variant="default" size="lg">
                {{ formatDateForLabel(form.expireDate) }}
                <ChevronDownIcon />
              </Button>
            </PopoverTrigger>
            <PopoverContent align="start">
              <Calendar
                layout="month-and-year"
                :model-value="formatDateForInput(form.expireDate)"
                @update:model-value="
                  (value) =>
                    (formModel.expireDate = value?.toDate(getLocalTimeZone()))
                "
              />
            </PopoverContent>
          </Popover>
        </div>

        <!-- Delivery Date -->
        <div class="create-quote-details__field">
          <label class="create-quote-details__label">Delivery date</label>
          <Popover>
            <PopoverTrigger as-child>
              <Button id="deliveryDate" variant="default" size="lg">
                {{ formatDateForLabel(form.deliveryDate) }}
                <ChevronDownIcon />
              </Button>
            </PopoverTrigger>
            <PopoverContent align="start">
              <Calendar
                layout="month-and-year"
                :model-value="formatDateForInput(form.deliveryDate)"
                @update:model-value="
                  (value) =>
                    (formModel.deliveryDate = value?.toDate(getLocalTimeZone()))
                "
              />
            </PopoverContent>
          </Popover>
        </div>

        <!-- Status -->
        <div class="create-quote-details__field">
          <label class="create-quote-details__label">Status</label>
          <Select v-model="formModel.status">
            <SelectTrigger class="create-quote-details__select-trigger">
              <SelectValue
                class="capitalize"
                :placeholder="QuoteStatusSchema.enum.draft"
                :default-value="QuoteStatusSchema.enum.draft"
              />
            </SelectTrigger>
            <SelectContent class="create-quote-details__select-content">
              <SelectItem
                v-for="(stat, i) in QuoteStatusLabelSchema.options"
                :key="stat"
                :value="QuoteStatusSchema.options[i] as QuoteStatus"
                class="create-quote-details__select-item capitalize"
              >
                {{ stat }}
              </SelectItem>
            </SelectContent>
          </Select>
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
                v-for="cur in CurrencySchema.options"
                :key="cur"
                :value="cur"
                class="create-quote-details__select-item"
              >
                {{ cur }}
              </SelectItem>
            </SelectContent>
          </Select>

          <p v-if="errors.currency" class="create-quote-details__error">
            Currency is required.
          </p>
        </div>

        <br />

        <!-- Delivery Site -->
        <div class="create-quote-details__field">
          <label class="create-quote-details__label">Delivery site</label>
          <Input
            v-model="formModel.deliverySite"
            type="text"
            placeholder="Enter delivery site"
            class="create-quote-details__input"
          />
        </div>

        <!-- Payment Type -->
        <div class="create-quote-details__field">
          <label class="create-quote-details__label">Payment type</label>
          <Input
            v-model="formModel.paymentType"
            type="text"
            placeholder="Enter payment type"
            class="create-quote-details__input"
          />
        </div>

        <!-- Client Company -->
        <div class="create-quote-details__field relative">
          <label class="create-quote-details__label">Client Company</label>
          <div class="flex gap-2">
            <InputGroup class="flex items-center space-x-2 border-none">
              <InputGroupAddon>
                <Search :size="14" />
              </InputGroupAddon>
              <InputGroupInput
                :model-value="clientInput"
                @update:model-value="$emit('client-input', $event)"
                @focus="$emit('client-focus', $event)"
                @blur="$emit('client-blur', $event)"
                :disabled="clientLocked"
                placeholder="Search company name..."
              />
              <InputGroupAddon v-if="clientLocked" align="inline-end">
                <Button
                  variant="ghost"
                  size="sm"
                  class="h-6 px-2 text-xs text-muted hover:text-white"
                  @click="$emit('cancel-client')"
                >
                  Change
                </Button>
              </InputGroupAddon>
              <InputGroupAddon
                v-else
                align="inline-end"
                class="text-muted-foreground text-xs"
              >
                {{ clientSuggestions.length }} results
              </InputGroupAddon>
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  @click="$emit('open-client-modal')"
                  variant="secondary"
                  size="sm"
                >
                  <PlusIcon class="size-3.5" />
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
          </div>

          <!-- Suggestions Dropdown -->
          <div
            v-if="showClientDropdown && !clientLocked"
            class="absolute left-0 right-0 top-[calc(100%+4px)] z-50 bg-[#090909] border border-white/10 rounded-xl shadow-2xl max-h-60 overflow-y-auto p-2"
          >
            <div
              v-if="clientLoading"
              class="p-4 text-center text-muted text-xs"
            >
              <i class="pi pi-spin pi-spinner mr-2" />
              Loading clients...
            </div>
            <template v-else>
              <button
                v-for="suggestion in clientSuggestions"
                :key="suggestion.id"
                @click="$emit('select-client', suggestion)"
                class="w-full text-left px-3 py-2 rounded-lg text-sm text-white hover:bg-white/10 transition-colors mb-1 flex justify-between items-center"
              >
                <span>{{ suggestion.companyName }}</span>
                <span class="text-xs text-muted">{{ suggestion.city }}</span>
              </button>
              <div
                v-if="clientSuggestions.length === 0"
                class="p-4 text-center text-muted text-xs"
              >
                No clients found.
              </div>
            </template>
          </div>

          <p v-if="errors.companyName" class="create-quote-details__error">
            The client is required.
          </p>
        </div>

        <!-- Annotations -->
        <div class="create-quote-details__field md:col-span-3">
          <label class="create-quote-details__label"
            >Private Annotations
            <span class="text-xs text-accent"
              >(clients will not see this notes)</span
            ></label
          >
          <textarea
            v-model="formModel.annotations"
            rows="3"
            class="create-quote-details__textarea resize-none"
            placeholder="Add internal notes..."
          ></textarea>
        </div>

        <!-- Observations -->
        <div class="create-quote-details__field md:col-span-3">
          <label class="create-quote-details__label">Observations</label>
          <textarea
            v-model="formModel.observations"
            rows="3"
            class="create-quote-details__textarea resize-none"
            placeholder="Add observations for the client..."
          ></textarea>
        </div>
      </div>
    </CardContent>
  </Card>
</template>
