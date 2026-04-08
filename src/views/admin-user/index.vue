<template>
  <div class="admin-user-container">
    <AdminPageHeader
      title="用户管理"
      description="仅超级管理员可用：新增后台账号，并给账号分配角色（决定可操作的功能范围）。"
      api-hint="GET /admin/user-manage/page · POST /admin/user-manage · PUT /admin/user-manage/{id}/roles"
    />

    <el-card shadow="never">
      <el-tabs v-model="activeTab" style="margin-bottom: 10px" @tab-change="onTabChange">
        <el-tab-pane label="前台用户" name="frontend" />
        <el-tab-pane label="后台用户" name="backend" />
      </el-tabs>

      <div class="filters">
        <el-input v-model="q.keyword" clearable placeholder="手机号/昵称/用户名" style="width: 260px" />
        <el-select
          v-if="activeTab === 'backend'"
          v-model="q.roleCode"
          clearable
          placeholder="按角色筛选"
          style="width: 180px"
        >
          <el-option v-for="r in roleOptions" :key="r.code" :label="r.name" :value="r.code" />
        </el-select>
        <el-button type="primary" :loading="loading" @click="load()">查询</el-button>
        <el-button :disabled="loading" @click="reset()">重置</el-button>
        <div class="spacer" />
        <el-button v-if="activeTab === 'backend'" type="success" @click="openCreate()">新增后台用户</el-button>
      </div>

      <el-table :data="list" v-loading="loading" border stripe empty-text="暂无用户">
        <el-table-column prop="id" label="ID" width="90" align="center" />
        <el-table-column prop="phone" label="手机号" width="140" />
        <el-table-column prop="nickname" label="昵称" min-width="160" show-overflow-tooltip />
        <el-table-column prop="username" label="用户名" width="140" show-overflow-tooltip />
        <el-table-column label="角色" min-width="220">
          <template #default="{ row }">
            <el-tag
              v-for="(n, idx) in (row.roleNames || [])"
              :key="idx"
              size="small"
              style="margin-right: 6px"
            >
              {{ n }}
            </el-tag>
            <span v-if="!row.roleNames || !row.roleNames.length">—</span>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column v-if="activeTab === 'backend'" label="操作" width="140" align="center" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openRoles(row)">改角色</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          background
          layout="total, prev, pager, next, sizes"
          :total="total"
          :page-size="q.size"
          :current-page="q.current"
          @update:current-page="(v) => (q.current = v, load())"
          @update:page-size="(v) => (q.size = v, q.current = 1, load())"
        />
      </div>
    </el-card>

    <!-- 新增用户 -->
    <el-dialog v-model="createVisible" title="新增后台用户" width="520px" destroy-on-close>
      <el-form :model="createForm" label-width="90px">
        <el-form-item label="手机号">
          <el-input v-model="createForm.phone" placeholder="用于登录后台" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="createForm.password" show-password placeholder="请输入初始密码" />
        </el-form-item>
        <el-form-item label="昵称">
          <el-input v-model="createForm.nickname" placeholder="客服看到的显示名" />
        </el-form-item>
        <el-form-item label="角色">
          <el-checkbox-group v-model="createForm.roleCodes">
            <el-checkbox v-for="r in roleOptions" :key="r.code" :label="r.code">{{ r.name }}</el-checkbox>
          </el-checkbox-group>
          <div class="tips">建议至少勾选“运营”，否则无法正常使用后台功能。</div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleCreate">保存</el-button>
      </template>
    </el-dialog>

    <!-- 改角色 -->
    <el-dialog v-model="rolesVisible" title="修改角色" width="520px" destroy-on-close>
      <el-alert
        type="info"
        :closable="false"
        title="修改后会立即生效（覆盖旧角色）。"
        style="margin-bottom: 10px"
      />
      <el-form :model="rolesForm" label-width="90px">
        <el-form-item label="用户">
          <span>{{ rolesUserLabel }}</span>
        </el-form-item>
        <el-form-item label="角色">
          <el-checkbox-group v-model="rolesForm.roleCodes">
            <el-checkbox v-for="r in roleOptions" :key="r.code" :label="r.code">{{ r.name }}</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="rolesVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleUpdateRoles">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import AdminPageHeader from '@/components/AdminPageHeader.vue'
import { createAdminUser, getAdminUserPage, updateAdminUserRoles } from '@/api/modules/userManage'

const roleOptions = [
  { code: 'operator', name: '运营' },
  { code: 'admin', name: '管理员' },
  { code: 'super_admin', name: '超级管理员' },
]
const frontendRoleCode = 'user'

const loading = ref(false)
const list = ref([])
const total = ref(0)
const saving = ref(false)
const activeTab = ref('frontend')

const q = reactive({
  current: 1,
  size: 10,
  keyword: '',
  roleCode: '',
})

async function load() {
  loading.value = true
  try {
    const params = {
      current: q.current,
      size: q.size,
      keyword: q.keyword || undefined,
      scope: activeTab.value,
      roleCode: activeTab.value === 'backend' ? (q.roleCode || undefined) : undefined,
    }
    const data = await getAdminUserPage(params)
    list.value = data?.records || []
    total.value = Number(data?.total || 0)
  } catch (e) {
    console.warn(e)
    ElMessage.error(e?.message || '加载失败')
    list.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

function reset() {
  q.current = 1
  q.size = 10
  q.keyword = ''
  q.roleCode = ''
  load()
}

function onTabChange() {
  q.current = 1
  q.roleCode = ''
  load()
}

const createVisible = ref(false)
const createForm = reactive({ phone: '', password: '', nickname: '', roleCodes: ['operator'] })

function openCreate() {
  createForm.phone = ''
  createForm.password = ''
  createForm.nickname = ''
  createForm.roleCodes = ['operator']
  createVisible.value = true
}

async function handleCreate() {
  if (!createForm.phone || !createForm.password) {
    ElMessage.warning('请填写手机号和密码')
    return
  }
  saving.value = true
  try {
    await createAdminUser({
      phone: createForm.phone,
      password: createForm.password,
      nickname: createForm.nickname,
      roleCodes: createForm.roleCodes,
    })
    ElMessage.success('已创建')
    createVisible.value = false
    load()
  } catch (e) {
    ElMessage.error(e?.message || '创建失败')
  } finally {
    saving.value = false
  }
}

const rolesVisible = ref(false)
const rolesForm = reactive({ userId: null, roleCodes: [] })
const rolesUserLabel = computed(() => {
  const u = list.value.find((x) => x.id === rolesForm.userId)
  if (!u) return '—'
  return `${u.nickname || u.username || '—'}（${u.phone || '—'}）`
})

function openRoles(row) {
  rolesForm.userId = row?.id ?? null
  rolesForm.roleCodes = Array.isArray(row?.roleCodes) ? [...row.roleCodes] : []
  rolesVisible.value = true
}

async function handleUpdateRoles() {
  if (!rolesForm.userId) return
  if (!rolesForm.roleCodes || !rolesForm.roleCodes.length) {
    ElMessage.warning('至少选择一个角色')
    return
  }
  saving.value = true
  try {
    await updateAdminUserRoles(rolesForm.userId, { roleCodes: rolesForm.roleCodes })
    ElMessage.success('已保存')
    rolesVisible.value = false
    load()
  } catch (e) {
    ElMessage.error(e?.message || '保存失败')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  load()
})
</script>

<style scoped>
.admin-user-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.filters {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}
.spacer {
  flex: 1;
}
.pagination {
  display: flex;
  justify-content: flex-end;
  padding-top: 12px;
}
.tips {
  margin-top: 6px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}
</style>

