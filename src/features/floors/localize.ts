import type { Floor, SectionKey } from "@/types/floor";
import { formatMessage } from "@/i18n/format";
import type { Dictionary } from "@/i18n/types";

export function localizeFloor(floor: Floor, dictionary: Dictionary) {
  const copy = dictionary.floors[floor.floorKey];
  return {
    title: copy.title,
    kicker: copy.kicker,
    viewerLabel: formatMessage(copy.viewerLabel, {
      name: dictionary.company.name,
    }),
    sections: floor.sectionKeys.map((key) => ({
      key,
      name: dictionary.sections[key as SectionKey],
    })),
  };
}
