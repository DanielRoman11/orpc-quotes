<script setup lang="ts">
import { Button } from "@/components/ui/button";
import {
  Circle,
  Eye,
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
} from "lucide-vue-next";

import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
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
} from "@/components/ui/dropdown-menu";
import QuotesTableSkeleton from "./components/QuotesTableSkeleton/QuotesTableSkeleton.vue";
import { type QuoteListOutput } from "@repo/contract";

interface Props {
  quotes: QuoteListOutput["data"];
  loading: boolean;
  onEdit: (id: string) => void;
  onView: (quote: QuoteListOutput["data"][number]) => void;
  onDelete: (id: string) => void;
}

const props = defineProps<Props>();

function getStatusIcon(status: string) {
  return { component: Circle, class: "text-muted" };
}

function formatMoney(
  value: number | string | null | undefined,
  currency: string,
) {
  return Number(value || 0).toLocaleString("es-CO", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  });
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
            class="hover:bg-white/2 transition-colors"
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
                quote.client?.companyName ?? "No client"
              }}</span>
            </TableCell>
            <TableCell class="quotes-view__td">
              <div class="quotes-view__author-wrap">
                <img
                  v-if="quote.author?.picture"
                  :src="quote?.author?.picture"
                  :alt="quote.author?.name"
                  class="quotes-view__author-image"
                  referrerpolicy="no-referrer"
                />
                <div v-else class="quotes-view__author-fallback">
                  {{ quote?.author?.name?.charAt(0).toUpperCase() }}
                </div>
                <span class="quotes-view__author-name">{{
                  quote.author?.name
                }}</span>
              </div>
            </TableCell>
            <TableCell class="quotes-view__td">
              <Badge :class="['quotes-view__priority-badge']">
                {{ quote.priority }}
              </Badge>
            </TableCell>
            <TableCell class="quotes-view__td">
              <div class="quotes-view__status-wrap">
                <component
                  :is="getStatusIcon(quote.status).component"
                  :class="getStatusIcon(quote.status).class"
                  class="size-3"
                />
                <span class="quotes-view__status-text">{{ quote.status }}</span>
              </div>
            </TableCell>
            <TableCell class="quotes-view__td">
              <div class="quotes-view__total-cell">
                <span class="quotes-view__total-value">{{
                  formatMoney(quote.totalPrice, quote.currency)
                }}</span>
                <span class="quotes-view__currency-text">{{
                  quote.currency
                }}</span>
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
                  <Button
                    variant="ghost"
                    size="icon"
                    class="quotes-view__btn-icon"
                  >
                    <MoreHorizontal class="w-3 h-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  class="bg-[#090909] border-white/10 text-white"
                >
                  <DropdownMenuLabel class="text-xs text-muted"
                    >Actions</DropdownMenuLabel
                  >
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
                    <DropdownMenuItem>
                      <Mail class="w-3 h-3 mr-2" /> Send Email
                    </DropdownMenuItem>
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
                    <DropdownMenuItem>
                      <Copy class="w-3 h-3 mr-2" /> Duplicate
                    </DropdownMenuItem>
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
                    <DropdownMenuSubContent
                      class="bg-[#090909] border-white/10 text-white"
                    >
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
          <TableEmpty v-if="quotes.length === 0" :colspan="8" class="p-6">
            <Empty class="border-0 p-0 md:p-0">
              <EmptyContent>
                <EmptyMedia variant="icon" class="bg-white/5 text-muted">
                  <FileText class="size-5" />
                </EmptyMedia>
                <EmptyHeader>
                  <EmptyTitle>No quotes found</EmptyTitle>
                  <EmptyDescription>
                    No quotes matched the current search and filters.
                  </EmptyDescription>
                </EmptyHeader>
              </EmptyContent>
            </Empty>
          </TableEmpty>
        </template>
      </TableBody>
    </Table>
  </div>
</template>
