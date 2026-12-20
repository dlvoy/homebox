<!-- Fork (docs/specs/04-home-recently-added): Recently Added on the home page, as icons or table, paged. -->
<script setup lang="ts">
  import { useI18n } from "vue-i18n";
  import MdiTable from "~icons/mdi/table";
  import MdiViewGridOutline from "~icons/mdi/view-grid-outline";
  import BaseCard from "@/components/Base/Card.vue";
  import Subtitle from "~/components/global/Subtitle.vue";
  import ItemCard from "~/components/Item/Card.vue";
  import ItemIconTile from "~/components/Item/IconTile.vue";
  import ItemViewTable from "~/components/Item/View/Table.vue";
  import { Button, ButtonGroup } from "@/components/ui/button";
  import {
    Pagination,
    PaginationEllipsis,
    PaginationFirst,
    PaginationLast,
    PaginationList,
    PaginationListItem,
  } from "@/components/ui/pagination";
  import type { HomeRecentView } from "~~/composables/use-preferences";

  const PAGE_SIZES: Record<HomeRecentView, number> = { icons: 12, table: 5 };

  const { t } = useI18n();
  const api = useUserApi();
  const preferences = useViewPreferences();
  const breakpoints = useBreakpoints();

  const view = computed<HomeRecentView>({
    get: () => (preferences.value.homeRecentView === "table" ? "table" : "icons"),
    set: value => {
      preferences.value.homeRecentView = value;
    },
  });
  const pageSize = computed(() => PAGE_SIZES[view.value]);
  const page = ref(1);

  watch(view, () => {
    page.value = 1;
  });

  const { data, refresh } = useAsyncData(
    "home-recently-added",
    async () => {
      const { data, error } = await api.items.getAll({
        page: page.value,
        pageSize: pageSize.value,
        orderBy: "createdAt",
        orderDirection: "desc",
      });
      if (error || !data) {
        return { items: [], total: 0 };
      }
      return { items: data.items ?? [], total: data.total ?? 0 };
    },
    { watch: [page, pageSize] }
  );

  onServerEvent(ServerEvent.EntityMutation, () => {
    refresh();
  });

  const items = computed(() => data.value?.items ?? []);
  const total = computed(() => data.value?.total ?? 0);
  const pageCount = computed(() => Math.max(1, Math.ceil(total.value / pageSize.value)));

  // Deleting items elsewhere can leave the current page past the end.
  watch(pageCount, count => {
    if (page.value > count) {
      page.value = count;
    }
  });

  function setPage(value: number) {
    page.value = Math.min(Math.max(1, value), pageCount.value);
  }
</script>

<template>
  <section>
    <div class="flex flex-wrap items-center justify-between gap-x-4">
      <Subtitle>{{ $t("home.recently_added") }}</Subtitle>
      <ButtonGroup class="mb-3" role="group" :aria-label="t('fork.home.recent_view')">
        <Button
          size="sm"
          :variant="view === 'icons' ? 'default' : 'outline'"
          :aria-pressed="view === 'icons'"
          @click="view = 'icons'"
        >
          <MdiViewGridOutline class="size-5" />
          {{ t("fork.home.recent_view_icons") }}
        </Button>
        <Button
          size="sm"
          :variant="view === 'table' ? 'default' : 'outline'"
          :aria-pressed="view === 'table'"
          @click="view = 'table'"
        >
          <MdiTable class="size-5" />
          {{ t("fork.home.recent_view_table") }}
        </Button>
      </ButtonGroup>
    </div>

    <p v-if="data && items.length === 0" class="ml-2 text-sm">{{ $t("items.no_results") }}</p>
    <div v-else-if="view === 'icons'" class="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      <ItemIconTile v-for="item in items" :key="item.id" :item="item" />
    </div>
    <BaseCard v-else-if="breakpoints.lg">
      <ItemViewTable :items="items" />
    </BaseCard>
    <div v-else class="grid grid-cols-1 gap-4 md:grid-cols-2">
      <ItemCard v-for="item in items" :key="item.id" :item="item" />
    </div>

    <div v-if="pageCount > 1" class="mt-4 flex justify-center">
      <Pagination
        v-slot="{ page: current }"
        :aria-label="t('fork.home.pagination')"
        :items-per-page="pageSize"
        :total="total"
        :sibling-count="1"
        :page="page"
        @update:page="setPage"
      >
        <PaginationList v-slot="{ items: pageItems }" class="flex items-center gap-1">
          <PaginationFirst @click="setPage(1)" />
          <template v-for="(item, index) in pageItems">
            <PaginationListItem v-if="item.type === 'page'" :key="index" :value="item.value" as-child>
              <Button
                class="size-10 p-0"
                :variant="item.value === current ? 'default' : 'outline'"
                :aria-label="t('fork.home.page', { page: item.value })"
                :aria-current="item.value === current ? 'page' : undefined"
                @click="setPage(item.value)"
              >
                {{ item.value }}
              </Button>
            </PaginationListItem>
            <PaginationEllipsis v-else :key="item.type" :index="index" />
          </template>
          <PaginationLast @click="setPage(pageCount)" />
        </PaginationList>
      </Pagination>
    </div>
  </section>
</template>
