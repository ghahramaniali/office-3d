"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BUILDING_STACK } from "@/features/floors/floors";
import { localizeFloor } from "@/features/floors/localize";
import { allowedFloors } from "@/features/users/access";
import { useGetCurrentUser, useAuthStore } from "@/hooks/useAuth";
import { formatMessage, numberLocale } from "@/i18n/format";
import { useI18n } from "@/i18n/I18nProvider";
import { withLocale } from "@/i18n/paths";
import styles from "./BuildingStack.module.css";

export function BuildingStack() {
  const { locale, dictionary } = useI18n();
  const token = useAuthStore((state) => state.token);
  const currentUser = useGetCurrentUser(Boolean(token));
  const visibleFloors = allowedFloors(currentUser.data);
  const stack = BUILDING_STACK.filter((floor) =>
    visibleFloors.some((item) => item.slug === floor.slug),
  );
  const defaultSlug =
    stack.find((floor) => floor.floorKey === "ground")?.slug ?? stack[0]?.slug ?? null;
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const activeSlug = selectedSlug ?? defaultSlug;

  const selected = useMemo(
    () => stack.find((floor) => floor.slug === activeSlug) ?? null,
    [activeSlug, stack],
  );

  if (currentUser.isLoading) {
    return null;
  }

  if (stack.length === 0) {
    return (
      <main className={styles.layout}>
        <section className={styles.empty}>
          <h1>{dictionary.building.noFloors}</h1>
          <p>{dictionary.building.noFloorsHelp}</p>
        </section>
      </main>
    );
  }

  return (
    <main className={styles.layout}>
      <div className={styles.intro}>
        <h1>{dictionary.building.title}</h1>
        <p>{dictionary.building.lead}</p>
      </div>

      <section className={styles.content}>
        <div className={styles.stack}>
          {stack.map((floor) => {
            const copy = localizeFloor(floor, dictionary);
            const active = floor.slug === activeSlug;
            return (
              <Link
                key={floor.slug}
                href={withLocale(locale, floor.path)}
                className={`${styles.floor} ${active ? styles.floorActive : ""}`}
                aria-label={copy.title}
                onMouseEnter={() => setSelectedSlug(floor.slug)}
                onFocus={() => setSelectedSlug(floor.slug)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={floor.bgImage} alt={copy.title} />
                <div className={styles.floorMeta}>
                  <div>
                    <span>{copy.kicker}</span>
                    <h2>{copy.title}</h2>
                  </div>
                  <span className={`${styles.count} ${active ? styles.countActive : ""}`}>
                    {formatMessage(dictionary.common.sections, {
                      count: copy.sections.length.toLocaleString(numberLocale(locale)),
                    })}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {selected && <FloorPanel floor={selected} />}
      </section>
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
        <div>
          <p className={styles.panelKicker}>{dictionary.building.kicker}</p>
          <h2>{copy.title}</h2>
        </div>
        <span className={styles.panelMeta}>
          {formatMessage(dictionary.common.sections, {
            count: copy.sections.length.toLocaleString(numberLocale(locale)),
          })}
        </span>
      </div>

      <ol className={styles.panelList}>
        {copy.sections.map((section, index) => (
          <li key={section.key} className={styles.sectionItem}>
            <div>
              <span className={styles.sectionIndex}>
                {(index + 1).toLocaleString(numberLocale(locale))}
              </span>
              <span className={styles.sectionName}>{section.name}</span>
            </div>
            <span className={styles.sectionLatin} dir="ltr">
              {dictionary.sectionLatin[section.key]}
            </span>
          </li>
        ))}
      </ol>

      <Link href={withLocale(locale, floor.path)} className={styles.enter}>
        {dictionary.building.enter}
      </Link>
    </aside>
  );
}
