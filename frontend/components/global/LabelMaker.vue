<script setup lang="ts">
  import { useI18n } from "vue-i18n";
  import { type QueryValue, route } from "../../lib/api/base/urls";
  import PageQRCode from "./PageQRCode.vue";
  import QrVariantToggle from "~/components/App/QrVariantToggle.vue";
  import { printQrImage, qrPngDataUrl, shortAssetUrl, type QrVariant } from "~~/lib/short-qr";
  import { DialogID } from "@/components/ui/dialog-provider/utils";
  import { toast } from "@/components/ui/sonner";
  import MdiLoading from "~icons/mdi/loading";
  import MdiPrinterPos from "~icons/mdi/printer-pos";
  import MdiFileDownload from "~icons/mdi/file-download";

  import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
  } from "@/components/ui/dialog";
  import { useDialog } from "@/components/ui/dialog-provider";
  import { Button, ButtonGroup } from "@/components/ui/button";
  import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

  const { t } = useI18n();
  const { openDialog, closeDialog } = useDialog();

  const props = defineProps<{
    type: string;
    id: string;
    assetId?: string;
  }>();

  // Fork (docs/specs/06-short-qr-codes): bare QR code of the short asset URL.
  const shortUrl = computed(() =>
    shortAssetUrl(window.location.origin, props.assetId ?? (props.type === "asset" ? props.id : undefined))
  );
  const variant = ref<QrVariant>("short");
  const shortImage = computed(() =>
    variant.value === "short" && shortUrl.value ? qrPngDataUrl(shortUrl.value) : undefined
  );

  const pubApi = usePublicApi();

  const { data: status } = useAsyncData(async () => {
    const { data, error } = await pubApi.status();
    if (error) {
      toast.error(t("components.global.label_maker.toast.load_status_failed"));
      return;
    }

    return data;
  });

  const serverPrinting = ref(false);

  function browserPrint() {
    if (shortImage.value) {
      printQrImage(shortImage.value);
      return;
    }

    const printWindow = window.open(getLabelUrl(false), "popup=true");

    if (printWindow !== null) {
      printWindow.onload = () => {
        printWindow.print();
      };
    }
  }

  async function serverPrint() {
    serverPrinting.value = true;
    try {
      await fetch(getLabelUrl(true));
    } catch (err) {
      console.error("Failed to print labels:", err);
      serverPrinting.value = false;
      toast.error(t("components.global.label_maker.toast.print_failed"));
      return;
    }

    toast.success(t("components.global.label_maker.toast.print_success"));
    closeDialog(DialogID.PrintLabel);
    serverPrinting.value = false;
  }

  function downloadLabel() {
    const link = document.createElement("a");
    link.download = `label-${props.id}.png`;
    link.href = getLabelUrl(false);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function getLabelUrl(print: boolean): string {
    const { selectedId } = useCollections();
    const params: Record<string, QueryValue> = { print };

    if (selectedId.value) {
      params.tenant = selectedId.value;
    }

    if (props.type === "item" || props.type === "entity") {
      return route(`/labelmaker/entity/${props.id}`, params);
    } else if (props.type === "location") {
      return route(`/labelmaker/location/${props.id}`, params);
    } else if (props.type === "asset") {
      return route(`/labelmaker/asset/${props.id}`, params);
    } else {
      throw new Error(`Unexpected labelmaker type ${props.type}`);
    }
  }
</script>

<template>
  <div>
    <Dialog :dialog-id="DialogID.PrintLabel">
      <DialogContent>
        <DialogHeader>
          <div class="mr-6 flex flex-wrap items-center justify-between gap-2">
            <DialogTitle>
              {{ $t("components.global.label_maker.print") }}
            </DialogTitle>
            <QrVariantToggle v-if="shortUrl" v-model="variant" />
          </div>
          <DialogDescription>
            {{ $t("components.global.label_maker.confirm_description") }}
          </DialogDescription>
        </DialogHeader>
        <img
          v-if="shortImage"
          :src="shortImage"
          :alt="shortUrl ?? ''"
          class="mx-auto w-48 [image-rendering:pixelated]"
        />
        <img v-else :src="getLabelUrl(false)" />
        <DialogFooter>
          <ButtonGroup>
            <Button
              v-if="!shortImage && (status?.labelPrinting || false)"
              type="submit"
              :disabled="serverPrinting"
              @click="serverPrint"
            >
              <MdiLoading v-if="serverPrinting" class="animate-spin" />
              {{ $t("components.global.label_maker.server_print") }}
            </Button>
            <Button type="submit" @click="browserPrint">
              {{ $t("components.global.label_maker.browser_print") }}
            </Button>
          </ButtonGroup>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <TooltipProvider :delay-duration="0">
      <ButtonGroup>
        <Button variant="outline" disabled class="disabled:opacity-100">
          {{ $t("components.global.label_maker.titles") }}
        </Button>

        <Tooltip>
          <TooltipTrigger as-child>
            <Button size="icon" @click="downloadLabel">
              <MdiFileDownload name="mdi-file-download" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {{ $t("components.global.label_maker.download") }}
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger as-child>
            <Button size="icon" @click="openDialog(DialogID.PrintLabel)">
              <MdiPrinterPos name="mdi-printer-pos" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {{ $t("components.global.label_maker.browser_print") }}
          </TooltipContent>
        </Tooltip>

        <PageQRCode :short-url="shortUrl" />
      </ButtonGroup>
    </TooltipProvider>
  </div>
</template>
