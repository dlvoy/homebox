<!-- Fork (docs/specs/06-short-qr-codes): Short | Long switch for QR code dialogs. -->
<script setup lang="ts">
  import { useI18n } from "vue-i18n";
  import { Button, ButtonGroup } from "@/components/ui/button";
  import type { QrVariant } from "~~/lib/short-qr";

  const { t } = useI18n();
  const variant = defineModel<QrVariant>({ required: true });
  const options: QrVariant[] = ["short", "long"];
</script>

<template>
  <ButtonGroup role="group" :aria-label="t('fork.qr.variant')">
    <Button
      v-for="option in options"
      :key="option"
      size="sm"
      :variant="variant === option ? 'default' : 'outline'"
      :aria-pressed="variant === option"
      @click="variant = option"
    >
      {{ t(`fork.qr.${option}`) }}
    </Button>
  </ButtonGroup>
</template>
