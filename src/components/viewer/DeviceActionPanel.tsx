"use client";

import { FAN_MODES, FRIDGE_MODES, deviceKind } from "@/features/devices/deviceKind";
import { numberLocale } from "@/i18n/format";
import { useI18n } from "@/i18n/I18nProvider";
import type { Device } from "@/types/device";
import styles from "./DeviceActionPanel.module.css";

interface DeviceActionPanelProps {
  device: Device;
  busy?: boolean;
  onClose: () => void;
  onToggle: () => void;
  onModeChange: (mode: string) => void;
  onTemperatureChange: (temp: number) => void;
}

export function DeviceActionPanel({
  device,
  busy = false,
  onClose,
  onToggle,
  onModeChange,
  onTemperatureChange,
}: DeviceActionPanelProps) {
  const { locale, dictionary } = useI18n();
  const copy = dictionary.viewer;
  const kind = deviceKind(device);
  const disabled = busy || !device.isOnline;
  const formatTemp = (value: number) =>
    `${value.toLocaleString(numberLocale(locale))}°C`;

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <div>
          <p className={styles.kicker}>{copy.kinds[kind]}</p>
          <h3 dir="ltr">{device.name}</h3>
        </div>
        <div className={styles.headerEnd}>
          <span className={device.isOnline ? styles.onlineBadge : styles.offlineBadge}>
            {device.isOnline ? copy.online : copy.offline}
          </span>
          <button
            type="button"
            onClick={onClose}
            className={styles.closeButton}
            aria-label={dictionary.common.close}
          >
            ×
          </button>
        </div>
      </div>

      {(device.location || device.serialNumber) && (
        <div className={styles.meta}>
          {device.location && (
            <div>
              <span>{copy.location}</span>
              <strong dir="ltr">{device.location}</strong>
            </div>
          )}
          {device.serialNumber && (
            <div>
              <span>{copy.serial}</span>
              <strong dir="ltr">{device.serialNumber}</strong>
            </div>
          )}
        </div>
      )}

      {kind === "light" && (
        <div className={styles.controls}>
          <div className={styles.statusRow}>
            <span>{copy.currentStatus}</span>
            <strong className={device.isOn ? styles.on : styles.off}>
              {device.isOn ? copy.on : copy.off}
            </strong>
          </div>
          <button
            type="button"
            onClick={onToggle}
            disabled={disabled}
            className={styles.primaryButton}
          >
            {device.isOn ? copy.turnOff : copy.turnOn}
          </button>
        </div>
      )}

      {kind === "fan" && (
        <div className={styles.controls}>
          <div className={styles.statusRow}>
            <span>{copy.power}</span>
            <button
              type="button"
              onClick={onToggle}
              disabled={disabled}
              className={`${styles.powerButton} ${device.isOn ? styles.powerOn : ""}`}
            >
              {device.isOn ? copy.on : copy.off}
            </button>
          </div>

          <div className={styles.controlGroup}>
            <span>{copy.fanMode}</span>
            <div className={styles.modeGrid4}>
              {FAN_MODES.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  disabled={disabled || !device.isOn}
                  className={`${styles.modeButton} ${device.mode === mode ? styles.active : ""}`}
                  onClick={() => onModeChange(mode)}
                >
                  {copy.fanModes[mode]}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.controlGroup}>
            <div className={styles.tempHead}>
              <span>{copy.targetTemp}</span>
              <strong>{formatTemp(device.temperature ?? 22)}</strong>
            </div>
            <input
              type="range"
              min="16"
              max="30"
              step="1"
              disabled={disabled || !device.isOn}
              value={device.temperature ?? 22}
              onChange={(event) => onTemperatureChange(Number(event.target.value))}
              className={styles.slider}
            />
            <div className={styles.tempScale}>
              <span>{formatTemp(16)}</span>
              <span>{formatTemp(30)}</span>
            </div>
          </div>
        </div>
      )}

      {kind === "fridge" && (
        <div className={styles.controls}>
          <div className={styles.statusRow}>
            <span>{copy.door}</span>
            <strong>{device.isDoorOpen ? copy.doorOpen : copy.doorClosed}</strong>
          </div>

          <div className={styles.controlGroup}>
            <span>{copy.coolingMode}</span>
            <div className={styles.modeGrid}>
              {FRIDGE_MODES.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  disabled={disabled}
                  className={`${styles.modeButton} ${
                    (device.mode ?? "Normal") === mode ? styles.active : ""
                  }`}
                  onClick={() => onModeChange(mode)}
                >
                  {copy.fridgeModes[mode]}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.controlGroup}>
            <div className={styles.tempHead}>
              <span>{copy.fridgeTemp}</span>
              <strong>{formatTemp(device.temperature ?? 4)}</strong>
            </div>
            <input
              type="range"
              min="1"
              max="8"
              step="0.5"
              disabled={disabled}
              value={device.temperature ?? 4}
              onChange={(event) => onTemperatureChange(Number(event.target.value))}
              className={styles.slider}
            />
            <div className={styles.tempScale}>
              <span>{formatTemp(1)}</span>
              <span>{formatTemp(8)}</span>
            </div>
          </div>
        </div>
      )}

      {kind === "unknown" && (
        <p className={styles.help}>{copy.unsupportedDevice}</p>
      )}
    </div>
  );
}
