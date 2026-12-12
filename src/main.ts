import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'
import vReveal from './directives/reveal'
import { siteTitle } from './config/site'

// 页面标题同样取自站点主体配置
document.title = siteTitle

// 创建Vue应用实例
const app = createApp(App)

// 滚动显现指令
app.directive('reveal', vReveal)

// 使用路由
app.use(router)

// 挂载应用
app.mount('#app')
