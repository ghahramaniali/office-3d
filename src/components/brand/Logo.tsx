import Image from "next/image";
import styles from "./Logo.module.css";

export function Logo() {
  return (
    <Image
      src="/images/Logo.png"
      alt=""
      fill
      sizes="42px"
      priority
      className={styles.logo}
    />
  );
}
