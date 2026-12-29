import Vue from 'vue'
import Element from 'element-ui'
import 'element-ui/lib/theme-chalk/index.css'
import './style.css'
import {store} from './store'
import {api} from './api'
import {router} from './router'
import App from './App.vue'
Vue.use(Element,{size:'small'})
Vue.prototype.$api=api
Vue.mixin({computed:{
  user(){return this.$store.getters.user},
  admin(){return this.user?.role==='ADMIN'},
  menus(){return this.$store.getters.menus},
  features(){return this.$store.getters.features}
}})
new Vue({router,store,render:h=>h(App)}).$mount('#app')
