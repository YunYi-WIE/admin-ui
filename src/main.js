import { createApp } from 'vue'
import App from './App.vue'
// 引入 Element Plus
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
// 引入我们写好的路由
import router from './router'
// 引入Pinia
import pinia from './store'

const app = createApp(App)

// 挂载插件
app.use(ElementPlus)
app.use(router)
app.use(pinia)

app.mount('#app')