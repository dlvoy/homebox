import { h, type FunctionalComponent } from "vue";
import MdiIcon from "~/components/global/MdiIcon.vue";
import MdiTagOutline from "~icons/mdi/tag-outline";
import MdiTreeOutline from "~icons/mdi/tree-outline";
import MdiBagSuitcaseOutline from "~icons/mdi/bag-suitcase-outline";
import MdiBedOutline from "~icons/mdi/bed-outline";
import MdiKitchenCounterOutline from "~icons/mdi/kitchen-counter-outline";
import MdiBookOpenVariantOutline from "~icons/mdi/book-open-variant-outline";
import MdiLaptopOutline from "~icons/mdi/laptop";
import MdiToolboxOutline from "~icons/mdi/toolbox-outline";
import MdiFileCabinetOutline from "~icons/mdi/folder-outline";
import MdiDresserOutline from "~icons/mdi/dresser-outline";
import MdiLightbulbOutline from "~icons/mdi/lightbulb-outline";
import MdiPowerPlugOutline from "~icons/mdi/power-plug-outline";
import MdiWrenchOutline from "~icons/mdi/wrench-outline";
import MdiDumbbellOutline from "~icons/mdi/dumbbell";
import MdiSofaOutline from "~icons/mdi/sofa-outline";
import MdiPalleteOutline from "~icons/mdi/palette-outline";

export const availableIcons = [
  { name: "tag-outline", component: MdiTagOutline },
  { name: "tree-outline", component: MdiTreeOutline },
  { name: "bag-suitcase-outline", component: MdiBagSuitcaseOutline },
  { name: "bed-outline", component: MdiBedOutline },
  { name: "kitchen-counter-outline", component: MdiKitchenCounterOutline },
  { name: "book-open-variant-outline", component: MdiBookOpenVariantOutline },
  { name: "laptop", component: MdiLaptopOutline },
  { name: "sofa-outline", component: MdiSofaOutline },
  { name: "toolbox-outline", component: MdiToolboxOutline },
  { name: "file-cabinet-outline", component: MdiFileCabinetOutline },
  { name: "dresser-outline", component: MdiDresserOutline },
  { name: "lightbulb-outline", component: MdiLightbulbOutline },
  { name: "power-plug-outline", component: MdiPowerPlugOutline },
  { name: "wrench-outline", component: MdiWrenchOutline },
  { name: "dumbbell", component: MdiDumbbellOutline },
  { name: "palette-outline", component: MdiPalleteOutline },
] as const;

export type IconName = (typeof availableIcons)[number]["name"];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getIconComponent(iconName: string | undefined): any {
  if (!iconName) {
    return defaultIcon;
  }
  const icon = availableIcons.find(i => i.name === iconName);
  return icon ? icon.component : mdiIconComponent(iconName);
}

// Fork (docs/specs/02-mdi-tag-icons): any other name is an MDI icon, rendered by MdiIcon once its
// part of the set has loaded. One component per name, so re-renders keep the same instance.
const mdiIconComponents = new Map<string, FunctionalComponent>();

function mdiIconComponent(name: string): FunctionalComponent {
  let component = mdiIconComponents.get(name);
  if (!component) {
    component = (_props, { attrs }) => h(MdiIcon, { ...attrs, name });
    component.inheritAttrs = false;
    component.displayName = `MdiIcon(${name})`;
    mdiIconComponents.set(name, component);
  }
  return component;
}

export function isPresetIcon(iconName: string | undefined): boolean {
  return !!iconName && availableIcons.some(i => i.name === iconName);
}

export const defaultIcon = MdiTagOutline;
