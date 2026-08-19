<script setup lang="ts">
import './ItemSearchDialog.css'
import { X, Clock, Tag, FolderOpen, Search, Plus, Package } from 'lucide-vue-next'
import { ref, computed, watch } from 'vue'
import { useRecentSearches } from '../../../../composables/useRecentSearches'
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
} from '@/components/ui/command'
import { Empty } from '@/components/ui/empty'
import { Button } from '@/components/ui/button'

interface Props {
  open: boolean
  categories: string[]
  itemsCountByCategory: Record<string, number>
  searchType: 'category' | 'items'
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'update:open', value: boolean): void
  (e: 'search', query: string, type: 'category' | 'items'): void
  (e: 'create-category', category: string): void
  (e: 'update:searchType', value: 'category' | 'items'): void
}>()

const searchInput = ref('')
const { recentSearches, clearRecentSearches } = useRecentSearches()

const topCategories = computed(() => {
  return Object.entries(props.itemsCountByCategory)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
    .map(([cat]) => cat)
})

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      searchInput.value = ''
    }
  },
)

function handleCategoryClick(category: string) {
  emit('search', category, 'category')
  emit('update:open', false)
}

function handleRecentClick(search: { query: string; type: 'category' | 'items' }) {
  emit('search', search.query, search.type)
  emit('update:open', false)
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter' && searchInput.value.trim()) {
    const query = searchInput.value.trim()
    if (!props.categories.includes(query)) {
      emit('create-category', query)
    }
    emit('search', query, 'category')
    emit('update:open', false)
  }
}
</script>

<template>
  <div v-if="open" class="item-search-dialog__overlay" @click.self="emit('update:open', false)">
    <div class="item-search-dialog__card">
      <Command class="item-search-dialog__command">
        <div class="item-search-dialog__input-wrapper">
          <CommandInput
            v-model="searchInput"
            :placeholder="
              searchType === 'category'
                ? 'Search or create category...'
                : 'Search items or categories...'
            "
            class="item-search-dialog__input"
            @keydown="handleKeydown"
          />
          <div class="item-search-dialog__input-addon">
            <Button
              variant="ghost"
              size="sm"
              :class="[
                'item-search-dialog__type-btn',
                searchType === 'category' && 'item-search-dialog__type-btn--active',
              ]"
              @click="emit('update:searchType', 'category')"
            >
              <Tag class="w-4 h-4" />
              Category
            </Button>
            <Button
              variant="ghost"
              size="sm"
              :class="[
                'item-search-dialog__type-btn',
                searchType === 'items' && 'item-search-dialog__type-btn--active',
              ]"
              @click="emit('update:searchType', 'items')"
            >
              <Package class="w-4 h-4" />
              Items
            </Button>
          </div>
        </div>

        <CommandList class="item-search-dialog__list">
          <CommandEmpty class="item-search-dialog__empty">
            Press Enter to create "{{ searchInput }}"
          </CommandEmpty>

          <CommandSeparator class="item-search-dialog__separator" />

          <CommandGroup heading="Suggestions" class="item-search-dialog__group">
            <template v-if="topCategories.length > 0">
              <CommandItem
                v-for="cat in topCategories"
                :key="cat"
                class="item-search-dialog__item"
                @select="handleCategoryClick(cat)"
              >
                <Tag class="item-search-dialog__item-icon" />
                <span>{{ cat }}</span>
              </CommandItem>
            </template>
            <Empty v-else class="item-search-dialog__empty-state">
              <FolderOpen class="item-search-dialog__empty-icon" />
              <span>No categories yet</span>
            </Empty>
          </CommandGroup>

          <CommandSeparator class="item-search-dialog__separator" />

          <CommandGroup heading="Recent" class="item-search-dialog__group">
            <template v-if="recentSearches.length > 0">
              <CommandItem
                v-for="(search, idx) in recentSearches"
                :key="idx"
                class="item-search-dialog__item"
                @select="handleRecentClick(search)"
              >
                <Clock class="item-search-dialog__item-icon" />
                <span>{{ search.query }}</span>
                <span class="item-search-dialog__item-type">({{ search.type }})</span>
              </CommandItem>
            </template>
            <Empty v-else class="item-search-dialog__empty-state">
              <Search class="item-search-dialog__empty-icon" />
              <span>No recent searches</span>
            </Empty>
          </CommandGroup>
        </CommandList>
        <div v-if="searchType === 'category'" class="item-search-dialog__footer">
          Press <kbd>Enter</kbd> to create a new category
        </div>
      </Command>
    </div>
  </div>
</template>
