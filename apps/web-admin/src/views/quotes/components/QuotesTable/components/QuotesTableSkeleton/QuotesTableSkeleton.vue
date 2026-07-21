<script setup lang="ts">
import { Skeleton } from "@/components/ui/skeleton";
import { TableCell, TableRow } from "@/components/ui/table";
</script>

<template>
  <TableRow class="hover:bg-transparent">
    <TableCell class="px-6 py-5">
      <div class="flex flex-col gap-1">
        <Skeleton class="h-4 w-16 bg-white/10 rounded" />
        <Skeleton class="h-3 w-20 bg-white/5 rounded" />
      </div>
    </TableCell>
    <TableCell class="px-6 py-5">
      <Skeleton class="h-4 w-32 bg-white/10 rounded" />
    </TableCell>
    <TableCell class="px-6 py-5">
      <div class="flex items-center gap-2">
        <Skeleton class="h-6 w-6 rounded-full bg-white/10" />
        <Skeleton class="h-4 w-24 bg-white/10 rounded" />
      </div>
    </TableCell>
    <TableCell class="px-6 py-5">
      <Skeleton class="h-5 w-16 rounded-full bg-white/10" />
    </TableCell>
    <TableCell class="px-6 py-5">
      <div class="flex items-center gap-2">
        <Skeleton class="h-3 w-3 rounded-full bg-white/10" />
        <Skeleton class="h-4 w-16 bg-white/10 rounded" />
      </div>
    </TableCell>
    <TableCell class="px-6 py-5">
      <Skeleton class="h-4 w-20 bg-white/10 rounded" />
    </TableCell>
    <TableCell class="px-6 py-5">
      <Skeleton class="h-5 w-8 rounded-full bg-white/10" />
    </TableCell>
    <TableCell class="px-6 py-5 text-right">
      <div class="flex justify-end gap-2">
        <Skeleton class="h-6 w-6 rounded bg-white/10" />
        <Skeleton class="h-6 w-6 rounded bg-white/10" />
        <Skeleton class="h-6 w-6 rounded bg-white/10" />
      </div>
    </TableCell>
  </TableRow>
</template>
