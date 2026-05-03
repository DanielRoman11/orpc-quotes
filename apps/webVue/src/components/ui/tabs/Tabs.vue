<script setup lang="ts">
import type { TabsRootEmits, TabsRootProps } from "reka-ui";
import type { HTMLAttributes } from "vue";

import { reactiveOmit } from "@vueuse/core";
import { TabsRoot, useForwardPropsEmits } from "reka-ui";
import { cn } from "@/lib/utils";

const props = withDefaults(
  defineProps<
    TabsRootProps & {
      class?: HTMLAttributes["class"];
      orientation?: "horizontal" | "vertical";
    }
  >(),
  {
    orientation: "horizontal",
  },
);

const emits = defineEmits<TabsRootEmits>();

const delegatedProps = reactiveOmit(props, "class", "orientation");
const forwarded = useForwardPropsEmits(delegatedProps, emits);
</script>

<template>
  <TabsRoot
    v-slot="slotProps"
    data-slot="tabs"
    :data-orientation="props.orientation"
    v-bind="forwarded"
    :class="
      cn(
        'group/tabs flex gap-2',
        props.orientation === 'horizontal' && 'flex-col',
        props.orientation === 'vertical' && 'flex-row',
        props.class,
      )
    "
  >
    <slot v-bind="slotProps" />
  </TabsRoot>
</template>
