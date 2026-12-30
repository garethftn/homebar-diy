import styles from "./App.module.css";

export function App() {
  // M0 intentionally does not read instance configuration or contact a backend.
  return (
    <main className={styles.main}>
      <section className={styles.panel} aria-labelledby="homebar-title">
        <h1 id="homebar-title">Homebar DIY</h1>
        <p>Setup required</p>
        <p lang="zh-CN">尚未配置</p>
      </section>
    </main>
  );
}
