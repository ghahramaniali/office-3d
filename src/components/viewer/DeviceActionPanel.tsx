"use client";

import { FAN_MODES, FRIDGE_MODES, deviceKind } from "@/features/devices/deviceKind";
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
  const { dictionary } = useI18n();
  const copy = dictionary.viewer;
  const kind = deviceKind(device);
  const disabled = busy || !device.isOnline;

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <div>
          <p className={styles.kicker}>{copy.kinds[kind]}</p>
          <h3>{device.name}</h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className={styles.closeButton}
          aria-label={dictionary.common.close}
        >
          ×
        </button>
      </div>

      <div className={styles.info}>
        <span className={device.isOnline ? styles.online : styles.offline}>
          {device.isOnline ? copy.online : copy.offline}
        </span>
        {device.location && <span>{device.location}</span>}
        {device.serialNumber && <span dir="ltr">{device.serialNumber}</span>}
      </div>

      {kind === "light" && (
        <div className={styles.controls}>
          <div className={styles.statusRow}>
            <span>{copy.lightStatus}</span>
            <strong className={device.isOn ? styles.on : styles.off}>
              {device.isOn ? copy.on : copy.off}
            </strong>
          </div>
          <button
            type="button"
            onClick={onToggle}
            disabled={disabled}
            className={`${styles.button} ${device.isOn ? styles.active : ""}`}
          >
            {device.isOn ? copy.turnOff : copy.turnOn}
          </button>
        </div>
      )}

      {kind === "fan" && (
        <div className={styles.controls}>
          <div className={styles.statusRow}>
            <span>{copy.power}</span>
            <strong className={device.isOn ? styles.on : styles.off}>
              {device.isOn ? copy.on : copy.off}
            </strong>
          </div>
          <button
            type="button"
            onClick={onToggle}
            disabled={disabled}
            className={`${styles.button} ${device.isOn ? styles.active : ""}`}
          >
            {device.isOn ? copy.turnOff : copy.turnOn}
          </button>

          <div className={styles.controlGroup}>
            <label htmlFor="fan-mode">{copy.fanMode}</label>
            <div className={styles.modeGrid}>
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
            <label htmlFor="fan-temp">
              {copy.temperature}: {device.temperature ?? 22}°C
            </label>
            <input
              id="fan-temp"
              type="range"
              min="16"
              max="30"
              step="1"
              disabled={disabled || !device.isOn}
              value={device.temperature ?? 22}
              onChange={(event) => onTemperatureChange(Number(event.target.value))}
              className={styles.slider}
            />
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
            <label htmlFor="fridge-mode">{copy.fridgeMode}</label>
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
            <label htmlFor="fridge-temp">
              {copy.temperature}: {device.temperature ?? 4}°C
            </label>
            <input
              id="fridge-temp"
              type="range"
              min="1"
              max="8"
              step="0.5"
              disabled={disabled}
              value={device.temperature ?? 4}
              onChange={(event) => onTemperatureChange(Number(event.target.value))}
              className={styles.slider}
            />
          </div>
        </div>
      )}

      {kind === "unknown" && (
        <p className={styles.help}>{copy.unsupportedDevice}</p>
      )}
    </div>
  );
}
