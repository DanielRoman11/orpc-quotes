import { orpc, client } from '@/lib/orpc'
import { useAuth } from '@/stores/auth'
import {
  normalizeItems,
  getErrorMessage,
  normalizeClient,
  toOptionalDateString,
} from '@/utils/common'
import { getLocalTimeZone, today, type DateValue } from '@internationalized/date'
import type { InferClientOutputs } from '@orpc/client'
import type { Client, CreateQuoteInput, Product, Quote } from '@repo/contract'
import { useQueryClient, useQuery, useMutation } from '@tanstack/vue-query'
import { computed, ref, watch, onMounted, type Ref } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'

type ClientOutputs = InferClientOutputs<typeof client>
type EditableQuoteResponse = Quote & {
  author?: string | { id?: number; name?: string | null } | null
}
type ProductListOutput = ClientOutputs['product']['list']

export function useCreateQuote(quoteId?: string) {
  const { user } = useAuth()
  const router = useRouter()
  const queryClient = useQueryClient()
  const isEditMode = computed(() => Boolean(quoteId))
  const isLoadingQuote = ref(false)

  const currencies = [
    { label: 'USD', value: 'USD' },
    { label: 'EUR', value: 'EUR' },
    { label: 'COP', value: 'COP' },
  ]

  const form = ref<CreateQuoteInput>({
    author: '',
    createdAt: today(getLocalTimeZone()).toDate(getLocalTimeZone()),
    currency: 'COP',
    approvedBy: undefined,
    client: { companyName: '', personType: 'company' },
    items: [],
  })

  watch(
    form,
    (newValue) => {
      console.log('nuevo:', JSON.stringify(newValue, null, 2))
    },
    { deep: true },
  )

  function resetDynamicInputs() {
    categoryInputs.value = form.value.items.map((item) => item.category ?? '')
  }

  function populateFormFromQuote(quote: EditableQuoteResponse) {
    const authorValue = quote.author as string | { name?: string | null } | null | undefined
    const authorName =
      typeof authorValue === 'string'
        ? authorValue
        : authorValue && typeof authorValue === 'object' && typeof authorValue.name === 'string'
          ? authorValue.name
          : (user.value?.name ?? '')

    const localTimeZone = getLocalTimeZone()

    form.value = {
      author: authorName,
      createdAt: quote.createdAt ?? today(localTimeZone).toDate(localTimeZone),
      currency: quote.currency,
      approvedBy: quote.approvedBy?.id ?? undefined,
      client: {
        companyName: quote.client.companyName,
        personType: quote.client.personType ?? 'company',
        id: quote.client.id,
      },
      items: (normalizeItems(quote.items) as CreateQuoteInput['items']) ?? [],
    }

    clientLocked.value = Boolean(quote.client?.id)
    clientInput.value = form.value.client.companyName
    resetDynamicInputs()
  }

  const errors = ref<Record<string, unknown> & { itemsFields?: Record<string, string>[] }>({})

  watch(
    () => user.value?.name,
    (authorName) => {
      if (authorName) {
        form.value.author = authorName
      }
    },
    { immediate: true },
  )

  function validateForm() {
    const err: Record<string, unknown> & {
      itemsFields: Record<string, string>[]
    } = {
      itemsFields: [],
    }

    if (!form.value.createdAt) err.createdAt = 'Creation date is required.'
    if (!form.value.currency) err.currency = 'Currency is required.'
    if (!form.value.client.companyName) err.companyName = 'The client is required.'
    if (!form.value.items.length) err.items = 'At least one item is required.'

    form.value.items.forEach((item, idx) => {
      const itemErr: Record<string, string> = {}
      if (!item.quantity || item.quantity <= 0) itemErr.quantity = 'Quantity is required (>0).'
      if (!item.product.description || item.product.description.length < 5)
        itemErr.description = 'Description is required (min 5 chars).'
      if (!item.product.unit || item.product.unit.length < 1 || item.product.unit.length > 20)
        itemErr.unit = 'Unit is required (1-20 chars).'
      err.itemsFields[idx] = itemErr
    })

    errors.value = err

    return (
      Object.keys(err).filter((key) => key !== 'itemsFields').length === 0 &&
      err.itemsFields.every((itemErr) => Object.keys(itemErr).length === 0)
    )
  }

  const isFormValid = computed(() => validateForm())

  function addItemToCategory(category: string) {
    form.value.items.push({
      quantity: null,
      price: null,
      category: category === 'No category' ? undefined : category,
      product: {
        description: '',
        unit: null,
        id: undefined,
      },
    })
  }

  function removeItem(idx: number) {
    if (form.value.items.length > 1) {
      form.value.items.splice(idx, 1)
    }
  }

  const categoryInputs = ref<string[]>([])
  const categoryTimeouts = ref<Array<ReturnType<typeof setTimeout> | undefined>>([])

  watch(
    () => form.value.items.length,
    (newLen) => {
      while (categoryInputs.value.length < newLen) categoryInputs.value.push('')
      while (categoryInputs.value.length > newLen) categoryInputs.value.pop()

      form.value.items.forEach((item, idx) => {
        if (!categoryInputs.value[idx]) categoryInputs.value[idx] = item.category || ''
      })
    },
    { immediate: true },
  )

  function onCategoryInput(val: string, idx: number) {
    if (!form.value.items[idx]) return

    categoryInputs.value[idx] = val
    clearTimeout(categoryTimeouts.value[idx])
    categoryTimeouts.value[idx] = setTimeout(() => {
      if (form.value.items[idx]) {
        form.value.items[idx].category = val.trim() || undefined
      }
    }, 1000)
  }

  function onCategoryBlur(idx: number) {
    const item = form.value.items[idx]
    const categoryInput = categoryInputs.value[idx]
    if (!item || categoryInput === undefined) return

    clearTimeout(categoryTimeouts.value[idx])
    item.category = categoryInput.trim() || undefined
  }

  const getCategories = computed(() => {
    if (form.value.items.length === 0) return ['No category']
    const categories = form.value.items.map((item) => item.category?.trim() || 'No category')
    return Array.from(new Set(categories))
  })

  const clientInput = ref('')
  const clientSuggestions = ref<Client[]>([])
  const showClientDropdown = ref(false)
  const clientLoading = ref(false)
  const clientLocked = ref(false)
  const clientSearchTerm = ref('')
  const clientSearchTimeout = ref<ReturnType<typeof setTimeout> | null>(null)

  const clientSuggestionsQuery = useQuery(
    computed(() => {
      return orpc.client.suggestions.queryOptions({
        input: { companyName: clientSearchTerm.value },
        queryKey: [orpc.client.suggestions.key],
        enabled: false,
      })
    }),
  )

  watch(
    () => clientSuggestionsQuery.data.value,
    (result) => {
      clientSuggestions.value = (result ?? []) as Client[]
    },
    { immediate: true },
  )

  watch(
    () => form.value.client.companyName,
    (val) => {
      clientInput.value = val
    },
    { immediate: true },
  )

  function onClientInput(e: Event | string) {
    const val = typeof e === 'string' ? e : (e.target as HTMLInputElement).value

    clientInput.value = val
    form.value.client.companyName = val
    form.value.client.id = undefined
    clientLocked.value = false

    if (clientSearchTimeout.value) {
      clearTimeout(clientSearchTimeout.value)
    }

    if (!val || val.length < 2) {
      clientSuggestions.value = []
      showClientDropdown.value = false
      clientLoading.value = false
      return
    }

    clientLoading.value = true

    clientSearchTimeout.value = setTimeout(async () => {
      try {
        clientSearchTerm.value = val
        await clientSuggestionsQuery.refetch()
        showClientDropdown.value = true
      } catch {
        clientSuggestions.value = []
        showClientDropdown.value = true
      } finally {
        clientLoading.value = false
      }
    }, 600)
  }

  function selectClientSuggestion(suggestion: Client) {
    form.value.client.companyName = suggestion.companyName
    form.value.client.id = suggestion.id
    clientInput.value = suggestion.companyName
    showClientDropdown.value = false
    clientLocked.value = true
  }

  function cancelClientSelection() {
    form.value.client.id = undefined
    clientLocked.value = false
  }

  function onClientFocus() {
    if (clientSuggestions.value.length > 0) showClientDropdown.value = true
  }

  function onClientBlur() {
    setTimeout(() => {
      showClientDropdown.value = false
    }, 200)
  }

  const calendarInput = ref(today(getLocalTimeZone())) as Ref<DateValue>

  function onCalendarInput(value: DateValue) {
    calendarInput.value = value
    form.value.createdAt = calendarInput.value.toDate(getLocalTimeZone())
  }

  const PRODUCT_PAGE_SIZE = 10
  const showProductModal = ref(false)
  const productSearchInput = ref('')
  const productSearchResults = ref<Product[]>([])
  const productSearchLoading = ref(false)
  const productSearchPage = ref(1)
  const productSearchTotal = ref(0)
  const selectedProductIdx = ref<number | null>(null)
  const createProductForm = ref({ description: '', unit: '' })
  const createProductLoading = ref(false)
  const createProductError = ref<string | null>(null)

  async function searchProduct(page = 1) {
    productSearchLoading.value = true

    try {
      const search = productSearchInput.value.trim()
      const result = (await client.product.list({
        page,
        limit: PRODUCT_PAGE_SIZE,
        search: search || undefined,
      })) as ProductListOutput

      productSearchPage.value = result.page
      productSearchTotal.value = result.total
      productSearchResults.value = result.data

      if (!createProductForm.value.description.trim()) {
        createProductForm.value.description = search
      }
    } catch {
      productSearchResults.value = []
      productSearchTotal.value = 0
    } finally {
      productSearchLoading.value = false
    }
  }

  function openProductModal(idx: number) {
    const item = form.value.items[idx]

    selectedProductIdx.value = idx
    productSearchInput.value = item?.product.description?.trim() ?? ''
    productSearchResults.value = []
    productSearchPage.value = 1
    productSearchTotal.value = 0
    createProductForm.value = {
      description: item?.product.description?.trim() ?? '',
      unit: item?.product.unit?.trim() ?? '',
    }
    createProductError.value = null
    showProductModal.value = true

    void searchProduct(1)
  }

  function selectProductSuggestionInModal(suggestion: Product) {
    if (selectedProductIdx.value === null) return

    const item = form.value.items[selectedProductIdx.value]
    if (!item) return

    item.product.description = suggestion.description
    item.product.unit = suggestion.unit
    item.product.id = suggestion.id

    showProductModal.value = false
  }

  async function createProductFromModal() {
    const description = createProductForm.value.description.trim()
    const unit = createProductForm.value.unit.trim()

    if (!description || !unit) {
      createProductError.value = 'Description and unit are required to create a product.'
      return
    }

    createProductLoading.value = true
    createProductError.value = null

    try {
      const product = (await client.product.create({ description, unit })) as Product
      selectProductSuggestionInModal(product)
    } catch (error) {
      createProductError.value = getErrorMessage(error)
    } finally {
      createProductLoading.value = false
    }
  }

  function onProductModalPageChange(event: { page: number }) {
    void searchProduct(event.page + 1)
  }

  function formatCurrency(value: number) {
    const currency = form.value.currency || 'USD'
    return value.toLocaleString('en-US', { style: 'currency', currency })
  }

  function getCategorySubtotal(cat: string) {
    return form.value.items
      .filter((item) => (item.category?.trim() || 'No category') === cat)
      .reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 0), 0)
  }

  const totalGeneral = computed(() => {
    return form.value.items.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 0), 0)
  })

  const createQuoteMutation = useMutation(
    orpc.quote.create.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries({ queryKey: ['quotes-list'] })
      },
    }),
  )

  const updateQuoteByIdMutation = useMutation(
    orpc.quote.update.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries({ queryKey: ['quotes-list'] })
      },
    }),
  )

  async function loadQuote() {
    if (!quoteId) return

    isLoadingQuote.value = true
    try {
      const quote = (await client.quote.find({ id: quoteId })) as EditableQuoteResponse
      populateFormFromQuote(quote)
    } catch (error) {
      toast.error('Error loading quote', { description: getErrorMessage(error) })
      router.push('/quotes')
    } finally {
      isLoadingQuote.value = false
    }
  }

  onMounted(() => {
    void loadQuote()
  })

  async function submitForm() {
    if (!validateForm()) return

    isLoadingQuote.value = true
    try {
      const payload = {
        createdAt: toOptionalDateString(form.value.createdAt),
        currency: form.value.currency as CreateQuoteInput['currency'],
        approvedBy: form.value.approvedBy,
        client: normalizeClient(form.value.client)!,
        items: normalizeItems(
          form.value.items.map((item) => ({
            quantity: item.quantity ?? 0,
            price: item.price ?? undefined,
            category: item.category,
            product: {
              description: item.product.description,
              unit: item.product.unit ?? '',
              id: item.product.id,
            },
          })),
        )!,
      }

      const data = (
        quoteId
          ? await updateQuoteByIdMutation.mutateAsync({ id: quoteId, ...payload })
          : await createQuoteMutation.mutateAsync(payload)
      ) as { id: string; status: string }

      toast.success(quoteId ? 'Quote Updated' : 'Quote Created', {
        description: quoteId
          ? `The quote ${data.id} has been updated.`
          : `The quote ${data.id} has been generated sucessfully. With status "${data.status}"`,
      })

      router.push('/quotes')
    } catch (error) {
      console.error(error)
      toast.error(quoteId ? 'Error al actualizar la cotizacion' : 'Error al crear una cotizacion', {
        description: getErrorMessage(error),
      })
    } finally {
      isLoadingQuote.value = false
    }
  }

  function updateForm(updates: Partial<CreateQuoteInput>) {
    form.value = { ...form.value, ...updates }
  }

  function updateCategory(oldCat: string, newCat: string) {
    form.value.items.forEach((item) => {
      if ((item.category?.trim() || 'No category') === oldCat) {
        item.category = newCat.trim() || undefined
      }
    })
  }

  return {
    form,
    currencies,
    isEditMode,
    isLoadingQuote,
    errors,
    isFormValid,
    updateForm,
    addItemToCategory,
    removeItem,
    categoryInputs,
    onCategoryInput,
    onCategoryBlur,
    getCategories,
    clientInput,
    clientSuggestions,
    showClientDropdown,
    clientLoading,
    clientLocked,
    onClientInput,
    selectClientSuggestion,
    cancelClientSelection,
    onClientFocus,
    onClientBlur,
    calendarInput,
    onCalendarInput,
    updateCategory,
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
    formatCurrency,
    getCategorySubtotal,
    totalGeneral,
    submitForm,
  }
}
