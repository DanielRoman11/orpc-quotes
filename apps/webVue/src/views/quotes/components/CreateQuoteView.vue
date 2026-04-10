<script setup lang="ts">
import "./CreateQuoteView.css";

import Button from "primevue/button";
import InputText from "primevue/inputtext";
import Textarea from "primevue/textarea";
import Calendar from "primevue/calendar";
import Card from "primevue/card";
import Divider from "primevue/divider";
import Dropdown from "primevue/dropdown";
import Dialog from "primevue/dialog";
import InputNumber from "primevue/inputnumber";
import Message from "primevue/message";
import Paginator from "primevue/paginator";
import Tag from "primevue/tag";
import TabView from "primevue/tabview";
import TabPanel from "primevue/tabpanel";
import { useCreateQuote } from "../composables/useQuotes";
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";

const route = useRoute();
const quoteId =
  typeof route.params.id === "string" ? route.params.id : undefined;

const {
  // Form data
  form,
  currencies,
  approvedByOptions,
  isEditMode,
  isLoadingQuote,

  // Client autocomplete
  clientInput,
  clientSuggestions,
  showClientDropdown,
  clientLoading,
  clientLocked,
  onClientInput,
  onClientFocus,
  onClientBlur,
  selectClientSuggestion,
  cancelClientSelection,

  // Category management
  categoryInputs,
  getCategories,
  onCategoryInput,
  onCategoryBlur,
  addItemToCategory,

  // Modal de productos
  showProductModal,
  productSearchInput,
  productSearchResults,
  productSearchLoading,
  productSearchPage,
  productSearchTotal,
  searchProduct,
  openProductModal,
  selectProductSuggestionInModal,
  createProductForm,
  createProductLoading,
  createProductError,
  createProductFromModal,
  onProductModalPageChange,

  // Form validation and submission
  errors,
  isFormValid,
  submitForm,

  // Item management
  removeItem,

  // Calculations
  formatCurrency,
  getCategorySubtotal,
  totalGeneral,
} = useCreateQuote(quoteId);

const router = useRouter();
const submitLabel = computed(() =>
  isEditMode.value ? "Update quote" : "Save quote",
);
const title = computed(() =>
  isEditMode.value ? "Update quote" : "Create quote",
);
const titleTag = computed(() =>
  isEditMode.value ? "Edit Quote" : "New Quote",
);
const subtitle = computed(() =>
  isEditMode.value
    ? "Adjust the quote details, grouped items, and totals before saving changes."
    : "A cleaner workspace for building the quote, grouping items, and reviewing totals.",
);

function goBack() {
  router.push("/quotes");
}
</script>

<template>
  <div v-if="isLoadingQuote" class="create-quote">
    <Card class="create-quote__section-card">
      <template #content>
        <div class="create-quote__subtitle">Loading quote...</div>
      </template>
    </Card>
  </div>

  <div v-else class="create-quote">
    <Card class="create-quote__header-card">
      <template #content>
        <div class="create-quote__header">
          <div class="create-quote__intro">
            <div class="create-quote__tags">
              <Tag :value="titleTag" severity="contrast" rounded />
              <Tag
                :value="`${form.items.length} items`"
                severity="secondary"
                rounded
              />
            </div>
            <div>
              <h1 class="create-quote__title">{{ title }}</h1>
              <p class="create-quote__subtitle">{{ subtitle }}</p>
            </div>
          </div>

          <div class="create-quote__header-actions">
            <Button
              label="Back"
              icon="pi pi-arrow-left"
              severity="secondary"
              outlined
              @click="goBack"
            />
            <Button
              :label="submitLabel"
              icon="pi pi-save"
              :disabled="!isFormValid || isLoadingQuote"
              @click="submitForm"
            />
          </div>
        </div>
      </template>
    </Card>

    <div class="create-quote__layout">
      <div class="create-quote__main">
        <Card class="create-quote__section-card">
          <template #title>Quote details</template>
          <template #subtitle
            >Core information used to create the quote</template
          >
          <template #content>
            <div class="create-quote__fields-grid">
              <div class="create-quote__field">
                <label class="create-quote__label">Author</label>
                <InputText
                  v-model="form.author"
                  class="create-quote__input"
                  placeholder="Who is creating this quote?"
                  disabled
                />
                <Message
                  v-if="errors.author"
                  severity="error"
                  size="small"
                  variant="simple"
                >
                  Author is required.
                </Message>
              </div>

              <div class="create-quote__field">
                <label class="create-quote__label">Creation date</label>
                <Calendar
                  v-model="form.createdAt"
                  class="create-quote__input"
                  date-format="dd/mm/yy"
                  show-icon
                  fluid
                />
                <Message
                  v-if="errors.createdAt"
                  severity="error"
                  size="small"
                  variant="simple"
                >
                  Creation date is required.
                </Message>
              </div>

              <div class="create-quote__field">
                <label class="create-quote__label">Currency</label>
                <Dropdown
                  v-model="form.currency"
                  :options="currencies"
                  option-label="label"
                  option-value="value"
                  placeholder="Select currency"
                  class="create-quote__input"
                />
                <Message
                  v-if="errors.currency"
                  severity="error"
                  size="small"
                  variant="simple"
                >
                  Currency is required.
                </Message>
              </div>

              <div class="create-quote__field">
                <label class="create-quote__label">Approved by</label>
                <Dropdown
                  v-model="form.approvedBy"
                  :options="approvedByOptions"
                  option-label="label"
                  option-value="value"
                  placeholder="Select approver"
                  class="create-quote__input"
                />
                <Message
                  v-if="errors.approvedBy"
                  severity="error"
                  size="small"
                  variant="simple"
                >
                  Approver is required.
                </Message>
              </div>

              <div class="create-quote__field create-quote__field--full">
                <div class="create-quote__field-header">
                  <label class="create-quote__label">Client company</label>
                  <Button
                    v-if="clientLocked"
                    label="Clear selection"
                    icon="pi pi-times"
                    text
                    size="small"
                    severity="secondary"
                    @click="cancelClientSelection"
                  />
                </div>

                <div class="create-quote__client-picker">
                  <InputText
                    v-model="clientInput"
                    class="create-quote__input"
                    placeholder="Start typing a company name"
                    :disabled="clientLocked"
                    @input="onClientInput"
                    @focus="onClientFocus"
                    @blur="onClientBlur"
                  />

                  <Card
                    v-if="showClientDropdown && !clientLocked"
                    class="create-quote__client-dropdown"
                  >
                    <template #content>
                      <div class="create-quote__client-dropdown-content">
                        <div
                          v-if="clientLoading"
                          class="create-quote__client-state"
                        >
                          <i class="pi pi-spin pi-spinner" />
                          Searching suggestions...
                        </div>

                        <Button
                          v-for="suggestion in clientSuggestions"
                          :key="suggestion.id"
                          :label="suggestion.companyName"
                          text
                          severity="secondary"
                          class="create-quote__client-option"
                          @mousedown.prevent="
                            () => selectClientSuggestion(suggestion)
                          "
                        />

                        <div
                          v-if="
                            !clientLoading && clientSuggestions.length === 0
                          "
                          class="create-quote__client-state"
                        >
                          No suggestions found.
                        </div>
                      </div>
                    </template>
                  </Card>
                </div>

                <Message
                  v-if="errors.companyName"
                  severity="error"
                  size="small"
                  variant="simple"
                >
                  The client is required.
                </Message>
              </div>
            </div>
          </template>
        </Card>

        <Card class="create-quote__section-card">
          <template #title>
            <div class="create-quote__section-title-row">
              <span>Items</span>
              <Tag :value="`${form.items.length}`" rounded severity="info" />
            </div>
          </template>
          <template #subtitle
            >Organize quote items by category and keep pricing tidy</template
          >
          <template #content>
            <TabView class="create-quote__tabs minimal-tabs">
              <TabPanel v-for="cat in getCategories" :key="cat" :value="cat">
                <template #header>
                  <div class="create-quote__tab-header">
                    <span class="create-quote__tab-title">{{ cat }}</span>
                    <span class="create-quote__tab-subtitle">
                      {{ formatCurrency(getCategorySubtotal(cat)) }}
                    </span>
                  </div>
                </template>

                <div class="create-quote__items-group">
                  <template v-for="(item, idx) in form.items" :key="idx">
                    <Card
                      v-if="(item.category?.trim() || 'No category') === cat"
                      class="create-quote__item-card"
                    >
                      <template #content>
                        <div class="create-quote__item-content">
                          <div class="create-quote__item-header">
                            <div class="create-quote__item-badges">
                              <Tag
                                :value="`Item ${form.items.indexOf(item) + 1}`"
                                rounded
                              />
                              <Tag
                                v-if="item.product.id"
                                value="Linked product"
                                severity="contrast"
                                rounded
                              />
                            </div>

                            <Button
                              icon="pi pi-trash"
                              label="Remove"
                              text
                              severity="danger"
                              :disabled="form.items.length === 1"
                              @click="() => removeItem(idx)"
                            />
                          </div>

                          <div
                            class="create-quote__item-grid create-quote__item-grid--split"
                          >
                            <div class="create-quote__field">
                              <label class="create-quote__label"
                                >Category</label
                              >
                              <InputText
                                v-model="categoryInputs[idx]"
                                class="create-quote__input"
                                placeholder="Optional category"
                                @input="
                                  (e: any) =>
                                    onCategoryInput(e.target.value, idx)
                                "
                                @blur="() => onCategoryBlur(idx)"
                              />
                            </div>

                            <div class="create-quote__line-total">
                              <div class="create-quote__line-total-label">
                                Line subtotal
                              </div>
                              <div class="create-quote__line-total-value">
                                {{
                                  formatCurrency(
                                    (item.price || 0) * (item.quantity || 0),
                                  )
                                }}
                              </div>
                            </div>
                          </div>

                          <div class="create-quote__field">
                            <div
                              class="create-quote__field-header create-quote__field-header--compact"
                            >
                              <label class="create-quote__label"
                                >Description</label
                              >

                              <div class="create-quote__inline-actions">
                                <Button
                                  :label="
                                    item.product.id
                                      ? 'Change product'
                                      : 'Select product'
                                  "
                                  icon="pi pi-search"
                                  text
                                  severity="secondary"
                                  @click="openProductModal(idx)"
                                />
                              </div>
                            </div>

                            <Textarea
                              v-model="item.product.description"
                              class="create-quote__input"
                              rows="4"
                              autoResize
                              placeholder="Select a product from the dialog"
                              disabled
                            />

                            <div class="create-quote__field-note">
                              Products can only be selected or created from the
                              dialog.
                            </div>

                            <Message
                              v-if="
                                errors.itemsFields &&
                                errors.itemsFields[idx]?.description
                              "
                              severity="error"
                              size="small"
                              variant="simple"
                            >
                              Description is required.
                            </Message>
                          </div>

                          <div
                            class="create-quote__item-grid create-quote__item-grid--triple"
                          >
                            <div class="create-quote__field">
                              <label class="create-quote__label"
                                >Quantity</label
                              >
                              <InputNumber
                                v-model="item.quantity"
                                class="create-quote__input"
                                :min="1"
                              />
                              <Message
                                v-if="
                                  errors.itemsFields &&
                                  errors.itemsFields[idx]?.quantity
                                "
                                severity="error"
                                size="small"
                                variant="simple"
                              >
                                Quantity is required (&gt;0).
                              </Message>
                            </div>

                            <div class="create-quote__field">
                              <label class="create-quote__label">Price</label>
                              <InputNumber
                                v-model="item.price"
                                class="create-quote__input"
                                mode="currency"
                                :currency="form.currency || 'USD'"
                                :minFractionDigits="2"
                              />
                            </div>

                            <div class="create-quote__field">
                              <label class="create-quote__label">Unit</label>
                              <InputText
                                v-model="item.product.unit"
                                class="create-quote__input"
                                placeholder="Select a product first"
                                disabled
                              />
                              <Message
                                v-if="
                                  errors.itemsFields &&
                                  errors.itemsFields[idx]?.unit
                                "
                                severity="error"
                                size="small"
                                variant="simple"
                              >
                                Unit is required.
                              </Message>
                            </div>
                          </div>
                        </div>
                      </template>
                    </Card>
                  </template>

                  <Divider />

                  <div class="create-quote__group-action">
                    <Button
                      icon="pi pi-plus"
                      label="Add item to this category"
                      outlined
                      severity="secondary"
                      @click="() => addItemToCategory(cat)"
                    />
                  </div>
                </div>
              </TabPanel>
            </TabView>
          </template>
        </Card>
      </div>

      <div class="create-quote__sidebar">
        <Card class="create-quote__summary-card">
          <template #title>Summary</template>
          <template #subtitle>Quick review before saving</template>
          <template #content>
            <div class="create-quote__summary">
              <div class="create-quote__summary-total">
                <div class="create-quote__summary-caption">Total quote</div>
                <div class="create-quote__summary-amount">
                  {{ formatCurrency(totalGeneral) }}
                </div>
              </div>

              <div class="create-quote__summary-stats">
                <div class="create-quote__summary-stat">
                  <div class="create-quote__summary-caption">Categories</div>
                  <div class="create-quote__summary-stat-value">
                    {{ getCategories.length }}
                  </div>
                </div>
                <div class="create-quote__summary-stat">
                  <div class="create-quote__summary-caption">Items</div>
                  <div class="create-quote__summary-stat-value">
                    {{ form.items.length }}
                  </div>
                </div>
              </div>

              <Divider />

              <div class="create-quote__summary-breakdown">
                <div
                  v-for="cat in getCategories"
                  :key="`summary-${cat}`"
                  class="create-quote__summary-row"
                >
                  <span class="create-quote__summary-row-label">{{ cat }}</span>
                  <span class="create-quote__summary-row-value">
                    {{ formatCurrency(getCategorySubtotal(cat)) }}
                  </span>
                </div>
              </div>

              <Divider />

              <Button
                :label="submitLabel"
                icon="pi pi-save"
                class="create-quote__save-button"
                :disabled="!isFormValid || isLoadingQuote"
                @click="submitForm"
              />
            </div>
          </template>
        </Card>
      </div>
    </div>
  </div>

  <Dialog
    v-model:visible="showProductModal"
    modal
    header="Search product"
    :closable="true"
    :style="{ width: '40rem', maxWidth: '95vw' }"
  >
    <div class="create-quote__dialog-content">
      <Message severity="info" size="small" variant="simple">
        Search existing products or create a new one here. The selected product
        will fill the quote item.
      </Message>

      <Card class="create-quote__dialog-card">
        <template #content>
          <div class="create-quote__dialog-search-row">
            <InputText
              v-model="productSearchInput"
              class="create-quote__input"
              placeholder="Search product description"
              @keyup.enter="searchProduct()"
            />
            <Button
              label="Search"
              icon="pi pi-search"
              :loading="productSearchLoading"
              @click="searchProduct()"
            />
          </div>

          <div class="create-quote__dialog-results">
            <div v-if="productSearchLoading" class="create-quote__client-state">
              <i class="pi pi-spin pi-spinner" />
              Loading products...
            </div>

            <template v-else>
              <Button
                v-for="product in productSearchResults"
                :key="product.id"
                text
                severity="secondary"
                class="create-quote__product-result"
                @click="selectProductSuggestionInModal(product)"
              >
                <div class="create-quote__product-option">
                  <span>{{ product.description }}</span>
                  <span class="create-quote__product-option-unit">{{
                    product.unit
                  }}</span>
                </div>
              </Button>

              <div
                v-if="productSearchResults.length === 0"
                class="create-quote__client-state"
              >
                No products found for this search.
              </div>
            </template>
          </div>

          <div class="create-quote__dialog-pagination">
            <span class="create-quote__dialog-pagination-note">
              Page {{ productSearchPage }} of
              {{ Math.max(1, Math.ceil(productSearchTotal / 10)) }}
            </span>
            <Paginator
              :rows="10"
              :totalRecords="productSearchTotal"
              :first="(productSearchPage - 1) * 10"
              template="PrevPageLink CurrentPageReport NextPageLink"
              currentPageReportTemplate="{first} - {last} of {totalRecords}"
              @page="onProductModalPageChange"
            />
          </div>

          <Divider />

          <div class="create-quote__dialog-create">
            <div>
              <div class="create-quote__label">
                Create product if it does not exist
              </div>
              <div class="create-quote__field-note">
                The new product will be created and selected for this quote item
                immediately.
              </div>
            </div>

            <div class="create-quote__item-grid create-quote__item-grid--split">
              <div class="create-quote__field">
                <label class="create-quote__label">Description</label>
                <InputText
                  v-model="createProductForm.description"
                  class="create-quote__input"
                  placeholder="New product description"
                />
              </div>

              <div class="create-quote__field">
                <label class="create-quote__label">Unit</label>
                <InputText
                  v-model="createProductForm.unit"
                  class="create-quote__input"
                  placeholder="Unit"
                />
              </div>
            </div>

            <Message
              v-if="createProductError"
              severity="error"
              size="small"
              variant="simple"
            >
              {{ createProductError }}
            </Message>

            <div class="create-quote__dialog-create-action">
              <Button
                label="Create and select product"
                icon="pi pi-plus"
                :loading="createProductLoading"
                @click="createProductFromModal"
              />
            </div>
          </div>
        </template>
      </Card>
    </div>
  </Dialog>
</template>
