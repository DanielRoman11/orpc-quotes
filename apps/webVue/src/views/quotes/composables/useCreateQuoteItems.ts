import type { CreateQuoteInput } from '@repo/contract'
import { computed, ref, watch, type Ref } from 'vue'

export function useCreateQuoteItems(form: Ref<CreateQuoteInput>) {
  const categoryInputs = ref<string[]>([])
  const categoryTimeouts = ref<Array<ReturnType<typeof setTimeout> | undefined>>([])

  function resetDynamicInputs() {
    categoryInputs.value = form.value.items.map((item) => item.category ?? '')
  }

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

  function updateCategory(oldCat: string, newCat: string) {
    form.value.items.forEach((item) => {
      if ((item.category?.trim() || 'No category') === oldCat) {
        item.category = newCat.trim() || undefined
      }
    })
  }

  return {
    categoryInputs,
    resetDynamicInputs,
    addItemToCategory,
    removeItem,
    onCategoryInput,
    onCategoryBlur,
    getCategories,
    updateCategory,
  }
}
