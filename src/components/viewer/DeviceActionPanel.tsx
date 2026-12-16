"use client";

import { Device } from "@/types/device";
import styles from "./DeviceActionPanel.module.css";

interface DeviceActionPanelProps {
  device: Device;
  onClose: () => void;
  onToggle: () => void;
  onSpeedChange?: (speed: number) => void;
  onTemperatureChange?: (temp: number) => void;
}

export function DeviceActionPanel({
  device,
  onClose,
  onToggle,
  onSpeedChange,
  onTemperatureChange,
}: DeviceActionPanelProps) {
  const deviceType = device.deviceType.name;

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <h3>{device.name}</h3>
        <button onClick={onClose} className={styles.closeButton}>×</button>
      </div>

      <div className={styles.info}>
        <span className={device.isOnline ? styles.online : styles.offline}>
          {device.isOnline ? "Online" : "Offline"}
        </span>
        <span>{device.location}</span>
      </div>

      {deviceType === "Light" && (
        <div className={styles.controls}>
          <button
            onClick={onToggle}
            className={`${styles.button} ${device.isOn ? styles.active : ""}`}
          >
            {device.isOn ? "Turn Off" : "Turn On"}
          </button>
        </div>
      )}

      {deviceType === "Conditioner" && (
        <div className={styles.controls}>
          <button
            onClick={onToggle}
            className={`${styles.button} ${device.isOn ? styles.active : ""}`}
          >
            {device.isOn ? "Turn Off" : "Turn On"}
          </button>

          {device.isOn && (
            <>
              <div className={styles.controlGroup}>
                <label>Speed: {device.speed}</label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={device.speed || 1}
                  onChange={(e) => onSpeedChange?.(parseInt(e.target.value))}
                  className={styles.slider}
                />
              </div>

              <div className={styles.controlGroup}>
                <label>Temperature: {device.temperature}°C</label>
                <input
                  type="range"
                  min="16"
                  max="30"
                  value={device.temperature || 22}
                  onChange={(e) => onTemperatureChange?.(parseFloat(e.target.value))}
                  className={styles.slider}
                />
              </div>

              <div className={styles.controlGroup}>
                <label>Mode: {device.mode}</label>
                <select
                  value={device.mode || "Cool"}
                  onChange={(e) => console.log("Mode change:", e.target.value)}
                  className={styles.select}
                >
                  <option value="Cool">Cool</option>
                  <option value="Heat">Heat</option>
                  <option value="Fan">Fan</option>
                  <option value="Auto">Auto</option>
                </select>
              </div>
            </>
          )}
        </div>
      )}

      {deviceType === "Fridge" && (
        <div className={styles.controls}>
          <div className={styles.info}>
            <span>Temperature: {device.temperature}°C</span>
            <span>Door: {device.isDoorOpen ? "Open" : "Closed"}</span>
          </div>
        </div>
      )}
    </div>
  );
}
