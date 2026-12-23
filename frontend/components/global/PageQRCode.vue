<script setup lang="ts">
  import { DialogID } from "@/components/ui/dialog-provider/utils";
  import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
  import { route } from "~/lib/api/base";
  import MdiQrcode from "~icons/mdi/qrcode";
  import { Button } from "@/components/ui/button";
  import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
  import { useDialog } from "@/components/ui/dialog-provider";
  import QrVariantToggle from "~/components/App/QrVariantToggle.vue";
  import { qrPngDataUrl, type QrVariant } from "~~/lib/short-qr";

  // Fork (docs/specs/06-short-qr-codes): short asset URL, when the page has one.
  const props = defineProps<{ shortUrl?: string | null }>();
  const variant = ref<QrVariant>("short");
  const activeShortUrl = computed(() => (variant.value === "short" && props.shortUrl) || null);

  const { openDialog } = useDialog();

  function getPageUrl(): string {
    return window.location.href;
  }

  function getQRCodeUrl(): string {
    const currentURL = getPageUrl();
    // Adjust route import as needed
    return route(`/qrcode`, { data: encodeURIComponent(currentURL) });
  }
</script>

<template>
  <Dialog :dialog-id="DialogID.PageQRCode">
    <DialogContent>
      <DialogHeader>
        <div class="mr-6 flex flex-wrap items-center justify-between gap-2">
          <DialogTitle>
            {{ $t("components.global.page_qr_code.page_url") }}
          </DialogTitle>
          <QrVariantToggle v-if="shortUrl" v-model="variant" />
        </div>
      </DialogHeader>
      <!-- The white padding is the quiet zone scanners need, also on dark themes. -->
      <div v-if="activeShortUrl" class="bg-white p-8">
        <img :src="qrPngDataUrl(activeShortUrl)" :alt="activeShortUrl" class="w-full [image-rendering:pixelated]" />
      </div>
      <img v-else :src="getQRCodeUrl()" />
      <p class="break-all text-center text-sm">
        {{ activeShortUrl ?? getPageUrl() }}
      </p>
    </DialogContent>
  </Dialog>

  <Tooltip>
    <TooltipTrigger as-child>
      <Button size="icon" @click="openDialog(DialogID.PageQRCode)">
        <MdiQrcode name="mdi-qrcode" />
      </Button>
    </TooltipTrigger>
    <TooltipContent>
      {{ $t("components.global.page_qr_code.qr_tooltip") }}
    </TooltipContent>
  </Tooltip>
</template>
