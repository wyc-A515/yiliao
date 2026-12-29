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
        <button :aria-current="$route.path==='/map'?'page':null" @click="go('/map')">
          <MenuIcon path="/map"/>医疗地图
        </button>
      </aside>
      <main>
        <button v-if="$route.path==='/map'" class="map-return" @click="leaveMap">
          <i class="el-icon-arrow-left" aria-hidden="true"></i>
          {{mapSource?'返回上一页':'返回工作台'}}
          <span v-if="mapSource">{{mapSource.title}}</span>
        </button>
        <keep-alive :key="viewSession" exclude="MedicalDirectory" :max="1">
          <router-view :key="viewSession+'/'+$route.path" @locations-changed="discardSource"></router-view>
        </keep-alive>
      </main>
    </div>
</template>
<script>
import MenuIcon from '../components/MenuIcon.vue'
import DoctorAccount from '../components/DoctorAccount.vue'

export default {
  components:{MenuIcon,DoctorAccount},
  data:()=>({viewSession:0,mapSource:null}),
  watch:{
    $route(to,from){
      if(to.path===from.path)return
      // Only retain the immediately preceding view for an uninterrupted map visit.
      if(to.path==='/map'){
        const menu=this.menus.find(item=>item.path===from.path)
        const title=from.path==='/home'?'工作台首页':menu?.meta.title
        this.mapSource=title?{url:from.fullPath,title,top:window.scrollY}:null
        this.$nextTick(()=>window.scrollTo(0,0))
        return
      }
      const source=this.mapSource
      this.mapSource=null
      if(from.path==='/map'&&source?.url===to.fullPath){
        this.$nextTick(()=>requestAnimationFrame(()=>{
          if(this.$route.fullPath===source.url)window.scrollTo(0,source.top)
        }))
      }else this.viewSession++
    }
  },
  methods:{
    discardSource(){this.mapSource=null},
    leaveMap(){
      if(this.mapSource)this.$router.back()
      else this.$router.replace('/home')
    },
    go(path){if(path!==this.$route.path)this.$router.push(path)}
  }
}
</script>
