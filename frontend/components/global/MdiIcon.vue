<!-- Fork (docs/specs/02-mdi-tag-icons): any Material Design icon by name, loaded on demand. -->
<script setup lang="ts">
  import MdiTagOutline from "~icons/mdi/tag-outline";
  import { iconBody, loadIcon } from "~/lib/mdi";

  const props = defineProps<{
    /** MDI icon name without prefix, e.g. "hammer-screwdriver". */
    name: string;
  }>();

  const failed = ref(false);

  watch(
    () => props.name,
    name => {
      failed.value = false;
      loadIcon(name).catch(() => {
        failed.value = true;
      });
    },
    { immediate: true }
  );

  // undefined while loading (empty box of the same size), null when unknown (default tag icon).
  const body = computed(() => (failed.value ? null : iconBody(props.name)));
</script>

<template>
  <MdiTagOutline v-if="body === null" />
  <!-- The body comes from the bundled MDI set, never from the stored name. -->
  <!-- eslint-disable-next-line vue/no-v-html -->
  <svg v-else xmlns="http://www.w3.org/2000/svg" width="1.2em" height="1.2em" viewBox="0 0 24 24" v-html="body ?? ''" />
</template>
