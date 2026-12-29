<template>
    <div class="shell">
      <header>
        <div class="brand"><b>✚</b> 智慧数字医疗信息管理系统</div>
        <template v-if="admin">
          <span>管理员　{{user.username}}</span>
          <el-button type="text" @click="$emit('logout')">退出登录</el-button>
        </template>
        <DoctorAccount v-else @logout="$emit('logout')"/>
      </header>
      <aside>
        <button :aria-current="$route.path==='/home'?'page':null" @click="go('/home')">
          <MenuIcon path="/home"/>工作台首页
        </button>
        <small>{{admin?'资料管理':'资料查询'}}</small>
        <button v-for="m in menus" :key="m.path" :aria-current="$route.path===m.path?'page':null" @click="go(m.path)">
          <MenuIcon :path="m.path"/>{{m.meta.title}}
        </button>
        <button v-if="features.mapKey" :aria-current="$route.path==='/map'?'page':null" @click="go('/map')">
          <MenuIcon path="/map"/>医疗地图
        </button>
      </aside>
      <main><router-view :key="$route.path"></router-view></main>
    </div>
</template>
<script>
import MenuIcon from '../components/MenuIcon.vue'
import DoctorAccount from '../components/DoctorAccount.vue'

export default {
  components:{MenuIcon,DoctorAccount},
  methods:{go(path){if(path!==this.$route.path)this.$router.push(path)}}
}
</script>
