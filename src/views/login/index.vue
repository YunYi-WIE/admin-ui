<template>
  <div class="login-page">
    <div class="login-panel login-panel--brand">
      <div class="brand-inner">
        <div class="brand-logo">Z</div>
        <h1>ZuHao 运营后台</h1>
        <p>与 OpenAPI 后台模块对齐：账号审核、订单、提现、分类与通知等能力统一入口。</p>
        <ul class="brand-list">
          <li>角色 ≥ operator 可登录（以服务端校验为准）</li>
          <li>接口前缀：<code>/admin/*</code></li>
        </ul>
      </div>
    </div>
    <div class="login-panel login-panel--form">
      <el-card class="login-card" shadow="never">
        <h2 class="form-title">登录</h2>
        <p class="form-sub">手机号 + 密码</p>

        <el-form
          ref="loginFormRef"
          :model="loginForm"
          :rules="loginRules"
          label-position="top"
          class="login-form"
          @submit.prevent="handleLogin"
        >
          <el-form-item label="手机号" prop="phone">
            <el-input v-model="loginForm.phone" placeholder="11 位手机号" :prefix-icon="User" clearable />
          </el-form-item>

          <el-form-item label="密码" prop="password">
            <el-input
              v-model="loginForm.password"
              type="password"
              placeholder="登录密码"
              :prefix-icon="Lock"
              clearable
              show-password
            />
          </el-form-item>

          <el-form-item>
            <el-button type="primary" :loading="loading" native-type="submit" class="login-button">进入后台</el-button>
          </el-form-item>
        </el-form>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'
import { useAuthStore } from '@/store/auth'

const router = useRouter()
const authStore = useAuthStore()

const loginFormRef = ref()
const loading = ref(false)

const loginForm = reactive({
  phone: '13336879228',
  password: '123456',
})

const validatePhone = (rule, value, callback) => {
  if (!value) callback(new Error('请输入手机号'))
  else if (!/^1[3-9]\d{9}$/.test(value)) callback(new Error('手机号格式不正确'))
  else callback()
}

const loginRules = {
  phone: [{ validator: validatePhone, trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码至少 6 位', trigger: 'blur' }
  ],
}

const handleLogin = async () => {
  if (!loginFormRef.value) return
  const valid = await loginFormRef.value.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    const result = await authStore.login({
      phone: loginForm.phone,
      password: loginForm.password,
    })
    if (result.success) {
      ElMessage.success('登录成功')
      router.push('/dashboard')
    } else {
      ElMessage.error(result.error?.message || '登录失败')
    }
  } catch (error) {
    ElMessage.error(error.message || '登录失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: grid;
  grid-template-columns: minmax(280px, 1fr) minmax(360px, 480px);
}

@media (max-width: 900px) {
  .login-page {
    grid-template-columns: 1fr;
  }
  .login-panel--brand {
    min-height: 200px;
    padding: 32px 24px !important;
  }
}

.login-panel--brand {
  background: linear-gradient(160deg, #0f172a 0%, #1e293b 45%, #312e81 100%);
  color: #e2e8f0;
  padding: 48px 56px;
  display: flex;
  align-items: center;
}

.brand-inner {
  max-width: 400px;
}
.brand-logo {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  color: #fff;
  font-size: 24px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24px;
}
.login-panel--brand h1 {
  margin: 0 0 12px;
  font-size: 28px;
  font-weight: 700;
  color: #f8fafc;
  letter-spacing: -0.02em;
}
.login-panel--brand p {
  margin: 0;
  line-height: 1.65;
  color: #94a3b8;
  font-size: 14px;
}
.brand-list {
  margin: 24px 0 0;
  padding-left: 18px;
  color: #94a3b8;
  font-size: 13px;
  line-height: 1.8;
}
.brand-list code {
  font-size: 12px;
  background: rgba(255, 255, 255, 0.08);
  padding: 2px 6px;
  border-radius: 4px;
}

.login-panel--form {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px 24px;
  background: var(--admin-bg);
}

.login-card {
  width: 100%;
  max-width: 400px;
  border-radius: 16px !important;
  border: 1px solid var(--admin-border) !important;
  padding: 8px 8px 16px;
}
.form-title {
  margin: 8px 0 4px;
  font-size: 22px;
  font-weight: 700;
  color: var(--admin-text);
}
.form-sub {
  margin: 0 0 20px;
  font-size: 13px;
  color: var(--admin-text-muted);
}
.login-form {
  margin-top: 8px;
}
.sms-row {
  display: flex;
  gap: 10px;
  width: 100%;
}
.sms-row .el-input {
  flex: 1;
}
.form-tip {
  display: block;
  margin-top: 6px;
  font-size: 12px;
  color: var(--admin-text-muted);
}
.form-tip code {
  font-size: 11px;
}
.login-button {
  width: 100%;
  height: 44px;
  font-size: 16px;
  margin-top: 8px;
}
</style>
