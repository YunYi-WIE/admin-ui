<template>
  <router-view />
</template>

<script setup>
</script>

<style>
:root {
  --admin-bg: #f1f5f9;
  --admin-text: #0f172a;
  --admin-text-secondary: #475569;
  --admin-text-muted: #94a3b8;
  --admin-border: #e2e8f0;
  --admin-fill: #f8fafc;
  --admin-accent: #3b82f6;
  --admin-menu-text: #cbd5e1;
}

body {
  margin: 0;
  padding: 0;
  font-family: "PingFang SC", "Microsoft YaHei", ui-sans-serif, system-ui, sans-serif;
  background-color: var(--admin-bg);
  color: var(--admin-text);
}

/* 列表页统一卡片圆角 */
.el-card {
  border-radius: 12px !important;
  border: 1px solid var(--admin-border) !important;
}
</style>