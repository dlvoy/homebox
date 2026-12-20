<!-- Fork (docs/specs/03-item-icons-view): the image half of an item card, with the name on top. -->
<template>
  <Card class="relative overflow-hidden">
    <div v-if="tableRow" class="absolute left-1 top-1 z-10">
      <Checkbox
        class="size-6 bg-accent hover:bg-background-accent"
        :model-value="tableRow.getIsSelected()"
        :aria-label="$t('components.item.view.selectable.select_card')"
        @update:model-value="tableRow.toggleSelected()"
      />
    </div>
    <NuxtLink
      class="relative block aspect-1"
      :to="`/${item.entityType?.isLocation ? 'location' : 'item'}/${item.id}`"
      :aria-label="item.name"
    >
      <img v-if="objectContain" class="absolute size-full object-cover blur-md" loading="lazy" :src="imageUrl" alt="" />
      <img
        class="absolute size-full"
        :class="objectContain ? 'object-contain' : 'object-cover'"
        loading="lazy"
        :src="imageUrl"
        alt=""
      />
      <span
        class="absolute right-1 top-1 line-clamp-2 max-w-[calc(100%-2.5rem)] text-ellipsis break-words rounded bg-background/80 px-1.5 py-0.5 text-right text-xs font-semibold text-foreground shadow-sm backdrop-blur-sm"
      >
        {{ item.name }}
      </span>
    </NuxtLink>
    <!-- Overlaid on the image rather than nested in the tile link, since links can't contain links. -->
    <div v-if="item.parent" class="pointer-events-none absolute inset-x-1 bottom-1 flex">
      <Badge
        class="pointer-events-auto max-w-full bg-secondary px-1.5 text-secondary-foreground hover:bg-secondary/70 hover:underline"
        :title="locationString"
      >
        <NuxtLink class="inline-flex min-h-6 min-w-0 items-center" :to="parentLink">
          <span class="truncate">{{ locationString }}</span>
        </NuxtLink>
      </Badge>
    </div>
  </Card>
</template>

<script setup lang="ts">
  import type { EntityOut, EntitySummary } from "~~/lib/api/types/data-contracts";
  import { Badge } from "@/components/ui/badge";
  import { Card } from "@/components/ui/card";
  import type { Row } from "@tanstack/vue-table";
  import { Checkbox } from "@/components/ui/checkbox";

  const props = defineProps({
    item: {
      type: Object as () => EntityOut | EntitySummary,
      required: true,
    },
    locationFlatTree: {
      type: Array as () => FlatTreeItem[],
      required: false,
      default: () => [],
    },
    tableRow: {
      type: Object as () => Row<EntitySummary>,
      required: false,
      default: () => null,
    },
  });

  const api = useUserApi();
  const preferences = useViewPreferences();

  // Image, fit and location texts as in Item/Card.vue (copied to leave the upstream card as it is).
  const imageUrl = computed(() => {
    if (!props.item.imageId) {
      return "/no-image.jpg";
    }
    if (props.item.thumbnailId) {
      return api.authURL(`/entities/${props.item.id}/attachments/${props.item.thumbnailId}`);
    }
    return api.authURL(`/entities/${props.item.id}/attachments/${props.item.imageId}`);
  });

  const objectContain = computed(() => imageUrl.value !== "/no-image.jpg" && !preferences.value.legacyImageFit);

  const locationString = computed(
    () => props.locationFlatTree.find(l => l.id === props.item.parent?.id)?.treeString || props.item.parent?.name
  );

  // The parent can be an item, which lives under /item, not /location.
  const parentLink = computed(
    () => `/${props.item.parent?.entityType?.isLocation === false ? "item" : "location"}/${props.item.parent?.id}`
  );
</script>
