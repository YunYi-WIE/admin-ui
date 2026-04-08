<template>
  <header class="admin-page-header">
    <div class="admin-page-header__text">
      <h1 class="admin-page-header__title">{{ title }}</h1>
      <p v-if="description" class="admin-page-header__desc">{{ description }}</p>
      <p v-if="apiHint" class="admin-page-header__api"><span class="label">接口</span>{{ apiHint }}</p>
    </div>
    <div v-if="$slots.extra" class="admin-page-header__extra">
      <slot name="extra" />
    </div>
  </header>
</template>

<script setup>
defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  apiHint: { type: String, default: '' }
})
</script>

<style scoped>
.admin-page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--admin-border);
}
.admin-page-header__title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: var(--admin-text);
  letter-spacing: -0.02em;
}
.admin-page-header__desc {
  margin: 8px 0 0;
  font-size: 14px;
  color: var(--admin-text-secondary);
  line-height: 1.5;
  max-width: 720px;
}
.admin-page-header__api {
  margin: 8px 0 0;
  font-size: 12px;
  color: var(--admin-text-muted);
  font-family: ui-monospace, monospace;
}
.admin-page-header__api .label {
  margin-right: 8px;
  padding: 2px 6px;
  border-radius: 4px;
  background: var(--admin-fill);
  color: var(--admin-text-secondary);
  font-family: inherit;
}
</style>
