"use client";

import { useState } from "react";
import Link from "next/link";
import { BUILDING_STACK, FLOORS } from "@/features/floors/floors";
import { localizeFloor } from "@/features/floors/localize";
import { formatMessage, numberLocale } from "@/i18n/format";
import { useI18n } from "@/i18n/I18nProvider";
import { withLocale } from "@/i18n/paths";
import styles from "./BuildingStack.module.css";

const FLOOR_COUNT = FLOORS.length;

export function BuildingStack() {
  const { locale, dictionary } = useI18n();
  const [hovered, setHovered] = useState<string | null>(null);

  const selected = hovered
    ? (BUILDING_STACK.find((floor) => floor.slug === hovered) ?? null)
    : null;

  return (
    <main
      className={styles.layout}
      style={{ ["--floor-count" as string]: String(FLOOR_COUNT) }}
    >
      <div className={styles.stack}>
        {BUILDING_STACK.map((floor) => (
          <Link
            key={floor.slug}
            href={withLocale(locale, floor.path)}
            className={`${styles.floor} ${
              hovered === floor.slug ? styles.floorHovered : ""
            }`}
            aria-label={localizeFloor(floor, dictionary).title}
            onMouseEnter={() => setHovered(floor.slug)}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered(floor.slug)}
            onBlur={() => setHovered(null)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={floor.bgImage} alt={localizeFloor(floor, dictionary).title} />
          </Link>
        ))}
      </div>

      {selected && (
        <FloorPanel floor={selected} />
      )}
    </main>
  );
}

function FloorPanel({
  floor,
}: {
  floor: (typeof BUILDING_STACK)[number];
}) {
  const { locale, dictionary } = useI18n();
  const copy = localizeFloor(floor, dictionary);

  return (
        <aside className={styles.panel}>
          <div className={styles.panelHead}>
            <span className={styles.panelIcon} aria-hidden="true">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
              >
                <path
                  d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <div className={styles.panelHeadText}>
              <p className={styles.panelKicker}>{dictionary.building.kicker}</p>
              <h2>{copy.title}</h2>
            </div>
          </div>

          <span className={styles.panelMeta}>
            {formatMessage(dictionary.common.sections, {
              count: copy.sections.length.toLocaleString(numberLocale(locale)),
            })}
          </span>

          <ul className={styles.panelList}>
            {copy.sections.map((section, index) => (
              <li key={section.key} className={styles.sectionItem}>
                <span className={styles.sectionIndex}>
                  {(index + 1).toLocaleString(numberLocale(locale))}
                </span>
                <span className={styles.sectionName}>{section.name}</span>
              </li>
            ))}
          </ul>
        </aside>
  );
}
