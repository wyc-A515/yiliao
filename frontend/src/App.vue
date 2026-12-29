<template>
  <div id="app">
    <div v-if="loading" class="center">正在加载工作台…</div>
    <div v-else-if="error" class="center"><h2>菜单加载失败</h2><el-button @click="restore()">重试</el-button><el-button @click="logout">退出</el-button></div>
    <Login v-else-if="!user" @signed-in="signedIn"/>
    <Layout v-else @logout="logout"/>
  </div>
</template>
<script>
import Login from './views/Login.vue'
import Layout from './layout/index.vue'
import {api} from './api'
import {register,restoreRoute,resetRoutes} from './router'
export default {
  components:{Login,Layout},
  data:()=>({loading:true,error:false,csrf:''}),
  created(){this.restore()},
  watch:{user(next){if(!next)resetRoutes()}},
  methods:{
    signedIn(csrf){this.csrf=csrf;this.restore('/home')},
    async restore(target=location.hash.slice(1)){
      this.loading=true
      try{
        const u=await this.$store.dispatch('loadMenu',{api,register})
        this.csrf=u.csrf
        this.error=false
        await restoreRoute(target,u.data.permissions)
      }catch(e){this.error=e.response?.status!==401}
      finally{this.loading=false}
    },
    async logout(){
      try{
        await api.post('/auth/logout',null,{headers:{'X-CSRF-TOKEN':this.csrf}})
      }catch(e){if(e.response?.status!==401)return}
      this.$store.commit('session',null)
      this.error=false
      this.csrf=''
      this.$router.replace('/login').catch(()=>{})
    }
  }
}
</script>
