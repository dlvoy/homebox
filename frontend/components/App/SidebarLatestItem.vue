<!-- Fork (docs/specs/05-sidebar-latest-item): the sidebar's link to home, showing the newest item's picture. -->
<script setup lang="ts">
  import { useI18n } from "vue-i18n";
  import AppLogo from "~/components/App/Logo.vue";

  const { t } = useI18n();
  const api = useUserApi();

  const { data, refresh } = useAsyncData("sidebar-latest-item", async () => {
    const { data, error } = await api.items.getAll({
      page: 1,
      pageSize: 1,
      orderBy: "createdAt",
      orderDirection: "desc",
      onlyWithPhoto: true,
    });
    if (error || !data) {
      return null;
    }
    return data.items?.[0] ?? null;
  });

  onServerEvent(ServerEvent.EntityMutation, () => {
    refresh();
  });

  // Adding or changing a photo sends no server event, but both the create dialog and the edit
  // page lead to another route afterwards, so refresh on navigation too.
  const route = useRoute();
  watch(
    () => route.path,
    () => {
      refresh();
    }
  );

  // Thumbnail first, then the photo itself, as in Item/IconTile.vue.
  const imageUrl = computed(() => {
    const item = data.value;
    if (!item?.imageId) {
      return null;
    }
    return api.authURL(`/entities/${item.id}/attachments/${item.thumbnailId || item.imageId}`);
  });

  const title = computed(() => (data.value ? t("fork.sidebar.latest_item", { name: data.value.name }) : undefined));

  const failed = ref(false);
  watch(imageUrl, () => {
    failed.value = false;
  });
</script>

<template>
  <NuxtLink
    v-if="imageUrl && !failed"
    class="block w-full group-data-[collapsible=icon]:hidden"
    to="/home"
    :title="title"
  >
    <img
      class="aspect-[4/3] w-full rounded-lg bg-background-accent object-cover"
      :src="imageUrl"
      alt=""
      @error="failed = true"
    />
  </NuxtLink>
  <!-- Upstream's badge, unchanged. -->
  <NuxtLink v-else class="group-data-[collapsible=icon]:hidden" to="/home">
    <div class="flex size-24 items-center justify-center rounded-full bg-background-accent p-4">
      <AppLogo />
    </div>
  </NuxtLink>
</template>
