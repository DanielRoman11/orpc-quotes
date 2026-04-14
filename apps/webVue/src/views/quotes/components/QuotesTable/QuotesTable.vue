<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@/components/ui/button'
import {
  CheckCircle2,
  Circle,
  Eye,
  Loader2,
  Pencil,
  Trash2,
  MoreHorizontal,
  Mail,
  Paperclip,
  Files,
  RefreshCw,
  Copy,
  FileText,
  MessageSquare,
  FilePlus,
  FileEdit,
  FileX,
} from 'lucide-vue-next'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from '@/components/ui/dropdown-menu'
import QuotesTableSkeleton from '../QuotesTableSkeleton/QuotesTableSkeleton.vue'

interface QuoteItem {
  id: number | string
  category: string
  quantity: number
  price: string | number
  product: {
    id: number | string
    description: string
    unit: string
  }
}

interface QuoteTableItem {
  id: string
  createdAt: string
  author: string
  authorImage: string | null
  client: { companyName: string } | null
  priority: string
  currency: string
  totalPrice: string | number
  status: string
  approvedBy: string | null
  items: QuoteItem[]
}

interface Props {
  quotes: QuoteTableItem[]
  loading: boolean
  onEdit: (id: string) => void
  onView: (quote: QuoteTableItem) => void
  onDelete: (id: string) => void
}

const props = defineProps<Props>()

function getStatusIcon(status: string) {
  switch (status) {
    case 'Aprobada':
      return { component: CheckCircle2, class: 'text-green-400' }
    case 'En Progreso':
      return { component: Loader2, class: 'text-blue-400 animate-spin' }
    default:
      return { component: Circle, class: 'text-muted' }
  }
}

function formatMoney(value: number | string | null | undefined, currency: string) {
  return Number(value || 0).toLocaleString('es-CO', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  })
}

// Author image helper passed as prop or implemented locally
const brokenAuthorImages = ref(new Set<string>())
function hasAuthorImage(quote: QuoteTableItem) {
  return Boolean(quote.authorImage) && !brokenAuthorImages.value.has(quote.id)
}
function handleAuthorImageError(quoteId: string) {
  brokenAuthorImages.value.add(quoteId)
}
</script>

<template>
  <div class="quotes-view__table-wrapper">
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead class="quotes-view__th">Quote</TableHead>
          <TableHead class="quotes-view__th">Client</TableHead>
          <TableHead class="quotes-view__th">Author</TableHead>
          <TableHead class="quotes-view__th">Priority</TableHead>
          <TableHead class="quotes-view__th">Status</TableHead>
          <TableHead class="quotes-view__th">Total</TableHead>
          <TableHead class="quotes-view__th">Items</TableHead>
          <TableHead class="quotes-view__th text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <template v-if="loading">
          <QuotesTableSkeleton v-for="i in 5" :key="i" />
        </template>
        <template v-else>
          <TableRow
            v-for="quote in quotes"
            :key="quote.id"
            class="hover:bg-white/[0.02] transition-colors"
          >
            <TableCell class="quotes-view__td">
              <div class="quotes-view__id-cell">
                <span class="quotes-view__id-text">{{ quote.id }}</span>
                <span class="quotes-view__date-text">{{
                  new Date(quote.createdAt).toLocaleDateString()
                }}</span>
              </div>
            </TableCell>
            <TableCell class="quotes-view__td">
              <span class="quotes-view__client-text">{{
                quote.client?.companyName ?? 'No client'
              }}</span>
            </TableCell>
            <TableCell class="quotes-view__td">
              <div class="quotes-view__author-wrap">
                <img
                  v-if="hasAuthorImage(quote)"
                  :src="quote.authorImage"
                  :alt="quote.author"
                  class="quotes-view__author-image"
                  referrerpolicy="no-referrer"
                  @error="handleAuthorImageError(quote.id)"
                />
                <div v-else class="quotes-view__author-fallback">
                  {{ quote.author.charAt(0).toUpperCase() }}
                </div>
                <span class="quotes-view__author-name">{{ quote.author }}</span>
              </div>
            </TableCell>
            <TableCell class="quotes-view__td">
              <Badge
                :class="[
                  'quotes-view__priority-badge',
                  {
                    'quotes-view__priority--alta': quote.priority === 'Alta',
                    'quotes-view__priority--normal': quote.priority === 'Normal',
                    'quotes-view__priority--baja': quote.priority === 'Baja',
                    'quotes-view__priority--default': !['Alta', 'Normal', 'Baja'].includes(
                      quote.priority,
                    ),
                  },
                ]"
              >
                {{ quote.priority }}
              </Badge>
            </TableCell>
            <TableCell class="quotes-view__td">
              <div class="quotes-view__status-wrap">
                <component
                  :is="getStatusIcon(quote.status).component"
                  :class="getStatusIcon(quote.status).class"
                  class="w-3 h-3"
                />
                <span class="quotes-view__status-text">{{ quote.status }}</span>
              </div>
            </TableCell>
            <TableCell class="quotes-view__td">
              <div class="quotes-view__total-cell">
                <span class="quotes-view__total-value">{{
                  formatMoney(quote.totalPrice, quote.currency)
                }}</span>
                <span class="quotes-view__currency-text">{{ quote.currency }}</span>
              </div>
            </TableCell>
            <TableCell class="quotes-view__td">
              <Badge variant="outline" class="quotes-view__items-badge">
                {{ quote.items.length }}
              </Badge>
            </TableCell>
            <TableCell class="quotes-view__td text-right">
              <DropdownMenu>
                <DropdownMenuTrigger as-child>
                  <Button variant="ghost" size="icon" class="quotes-view__btn-icon">
                    <MoreHorizontal class="w-3 h-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" class="bg-[#090909] border-white/10 text-white">
                  <DropdownMenuLabel class="text-xs text-muted">Actions</DropdownMenuLabel>
                  <DropdownMenuGroup>
                    <DropdownMenuItem @click="onView(quote)">
                      <Eye class="w-3 h-3 mr-2" /> Details
                    </DropdownMenuItem>
                    <DropdownMenuItem @click="onEdit(quote.id)">
                      <Pencil class="w-3 h-3 mr-2" /> Edit
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator class="bg-white/10" />
                  <DropdownMenuGroup>
                    <DropdownMenuItem> <Mail class="w-3 h-3 mr-2" /> Send Email </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Paperclip class="w-3 h-3 mr-2" /> Attach Files
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Files class="w-3 h-3 mr-2" /> See Files Attached
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator class="bg-white/10" />
                  <DropdownMenuGroup>
                    <DropdownMenuItem>
                      <RefreshCw class="w-3 h-3 mr-2" /> Change Status
                    </DropdownMenuItem>
                    <DropdownMenuItem> <Copy class="w-3 h-3 mr-2" /> Duplicate </DropdownMenuItem>
                    <DropdownMenuItem>
                      <FileText class="w-3 h-3 mr-2" /> Convert to Invoice
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <MessageSquare class="w-3 h-3 mr-2" /> Change Annotations
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator class="bg-white/10" />
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger>
                      <Files class="w-3 h-3 mr-2" /> File Management
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent class="bg-[#090909] border-white/10 text-white">
                      <DropdownMenuItem>
                        <FilePlus class="w-3 h-3 mr-2" /> Create File
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <FileEdit class="w-3 h-3 mr-2" /> Edit File
                      </DropdownMenuItem>
                      <DropdownMenuItem class="text-red-400">
                        <FileX class="w-3 h-3 mr-2" /> Delete File
                      </DropdownMenuItem>
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>
                  <DropdownMenuSeparator class="bg-white/10" />
                  <DropdownMenuItem
                    @click="onDelete(quote.id)"
                    class="text-red-400 focus:text-red-500 focus:bg-red-400/10"
                  >
                    <Trash2 class="w-3 h-3 mr-2" /> Delete Quote
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
          <TableRow v-if="quotes.length === 0">
            <TableCell colspan="8" class="px-6 py-12 text-center text-muted">
              No quotes found matching your search.
            </TableCell>
          </TableRow>
        </template>
      </TableBody>
    </Table>
  </div>
</template>
