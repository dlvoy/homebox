<!-- Fork (docs/specs/02-mdi-tag-icons): search and pick any Material Design icon. -->
<script setup lang="ts">
  import { useI18n } from "vue-i18n";
  import MdiMagnify from "~icons/mdi/magnify";
  import MdiChevronUp from "~icons/mdi/chevron-up";
  import { Button } from "~/components/ui/button";
  import { Input } from "~/components/ui/input";
  import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/components/ui/select";
  import MdiIcon from "~/components/global/MdiIcon.vue";
  import { isPresetIcon } from "~/lib/icons";
  import { loadAllIcons, loadSearchIndex, searchIcons, type MdiSearchIndex } from "~/lib/mdi";

  /** Icon name; "" when no icon is chosen. */
  const value = defineModel<string>({ default: "" });

  const { t } = useI18n();

  const PAGE_SIZE = 120;
  // Select items cannot have an empty value, so "all categories" needs a key of its own.
  const ALL = "__all__";

  const panelId = useId();
  const open = ref(false);
  const query = ref("");
  const debouncedQuery = refDebounced(query, 150);
  const category = ref<string>(ALL);
  const limit = ref(PAGE_SIZE);
  const index = shallowRef<MdiSearchIndex | null>(null);
  const status = ref<"idle" | "loading" | "ready" | "error">("idle");
  const searchInput = ref<{ $el: HTMLInputElement } | null>(null);

  const customSelected = computed(() => (value.value && !isPresetIcon(value.value) ? value.value : ""));

  const categories = computed(() => (index.value ? Object.keys(index.value.categories).sort() : []));

  const results = computed(() =>
    index.value ? searchIcons(index.value, debouncedQuery.value, category.value === ALL ? null : category.value) : []
  );
  const shown = computed(() => results.value.slice(0, limit.value));

  watch([debouncedQuery, category], () => {
    limit.value = PAGE_SIZE;
  });

  async function ensureLoaded() {
    if (status.value === "loading" || status.value === "ready") {
      return;
    }
    status.value = "loading";
    try {
      const [loadedIndex] = await Promise.all([loadSearchIndex(), loadAllIcons()]);
      index.value = loadedIndex;
      status.value = "ready";
    } catch (err) {
      console.error("loading MDI icons failed", err);
      status.value = "error";
    }
  }

  function toggle() {
    open.value = !open.value;
    if (open.value) {
      ensureLoaded();
      nextTick(() => searchInput.value?.$el?.focus());
    }
  }

  function select(name: string) {
    value.value = value.value === name ? "" : name;
  }
</script>

<template>
  <div class="flex flex-col gap-2">
    <div class="flex flex-wrap items-center gap-2">
      <Button
        v-if="customSelected"
        type="button"
        size="sm"
        class="h-10 max-w-full gap-2"
        :title="t('fork.icon_browser.selected', { name: customSelected })"
        :aria-label="t('fork.icon_browser.clear', { name: customSelected })"
        @click="select(customSelected)"
      >
        <MdiIcon :name="customSelected" class="size-5" />
        <span class="truncate">{{ customSelected }}</span>
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        class="h-10"
        :aria-expanded="open"
        :aria-controls="panelId"
        @click="toggle"
      >
        <MdiChevronUp v-if="open" class="size-5" />
        <MdiMagnify v-else class="size-5" />
        {{ open ? t("fork.icon_browser.hide") : t("fork.icon_browser.browse") }}
      </Button>
    </div>

    <div v-if="open" :id="panelId" class="flex flex-col gap-2 rounded-md border p-2">
      <div class="flex flex-col gap-2 sm:flex-row">
        <Input
          ref="searchInput"
          v-model="query"
          type="search"
          class="grow"
          :placeholder="t('fork.icon_browser.search_placeholder')"
          :aria-label="t('fork.icon_browser.search')"
          @keydown.enter.prevent
        />
        <Select v-model="category" :disabled="status !== 'ready'">
          <SelectTrigger class="sm:w-52" :aria-label="t('fork.icon_browser.category')">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem :value="ALL">{{ t("fork.icon_browser.all_categories") }}</SelectItem>
            <SelectItem v-for="name in categories" :key="name" :value="name">{{ name }}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <p v-if="status === 'loading'" class="text-sm text-muted-foreground">{{ t("fork.icon_browser.loading") }}</p>
      <p v-else-if="status === 'error'" class="text-sm text-destructive">{{ t("fork.icon_browser.load_error") }}</p>
      <template v-else-if="status === 'ready'">
        <p class="text-xs text-muted-foreground" aria-live="polite">
          {{ t("fork.icon_browser.matches", { count: results.length }) }}
        </p>
        <div
          v-if="shown.length > 0"
          class="grid max-h-64 grid-cols-[repeat(auto-fill,minmax(2.5rem,1fr))] gap-1 overflow-y-auto p-0.5"
        >
          <Button
            v-for="name in shown"
            :key="name"
            type="button"
            size="sm"
            :variant="value === name ? 'default' : 'outline'"
            class="flex size-10 items-center justify-center p-0"
            :title="name"
            :aria-label="
              value === name ? t('fork.icon_browser.clear', { name }) : t('fork.icon_browser.select', { name })
            "
            :aria-pressed="value === name"
            @click="select(name)"
          >
            <MdiIcon :name="name" class="size-5" />
          </Button>
        </div>
        <Button
          v-if="results.length > shown.length"
          type="button"
          variant="ghost"
          size="sm"
          class="self-center"
          @click="limit += PAGE_SIZE"
        >
          {{ t("fork.icon_browser.show_more") }}
        </Button>
      </template>
    </div>
  </div>
</template>
