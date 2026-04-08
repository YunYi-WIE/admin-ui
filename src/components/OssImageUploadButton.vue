<template>
  <el-upload
    :show-file-list="false"
    accept="image/*"
    :disabled="loading"
    :http-request="doUpload"
  >
    <el-button size="small" type="primary" :loading="loading">{{ label }}</el-button>
  </el-upload>
</template>

<script setup>
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import { uploadImageFile } from '@/api/upload';

defineProps({
  label: { type: String, default: '上传到 OSS' },
});

const emit = defineEmits(['success']);

const loading = ref(false);

async function doUpload(req) {
  loading.value = true;
  try {
    const { url } = await uploadImageFile(req.file);
    emit('success', url);
    ElMessage.success('上传成功');
    req.onSuccess?.({ url });
  } catch (e) {
    ElMessage.error(e?.message || '上传失败');
    req.onError?.(e);
  } finally {
    loading.value = false;
  }
}
</script>
