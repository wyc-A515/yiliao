<template>
<div><h2>工作台首页</h2>
    <section class="hero"><div><small>{{admin?'管理工作台':'医师工作台'}}</small>
    <h1>你好，{{user.displayName || user.username}}</h1>
    <el-button type="primary" @click="$router.push(admin?'/doctors?new=1':'/drugs')">{{admin?'打开登记表':'查询药品'}}　→</el-button></div>
    <el-carousel height="120px" arrow="never"><el-carousel-item v-for="(tip,i) in tips" :key="tip"><strong>查询提示　0{{i+1}}</strong><p>{{tip}}</p></el-carousel-item></el-carousel></section>
    <h2>快捷入口</h2>
    <div class="grid">
      <button v-for="m in menus" :key="m.name" @click="$router.push(m.path)">
        <MenuIcon :path="m.path"/>{{m.meta.title}}<span aria-hidden="true">›</span>
      </button>
      <button v-if="features.mapKey" @click="$router.push('/map')">
        <MenuIcon path="/map"/>医疗地图<span aria-hidden="true">›</span>
      </button>
    </div>
    <template v-if="stats"><h2>数据面板</h2>
    <div class="grid"><section v-for="(label,k) in labels" :key="k">{{label}}<strong>{{stats.counts[k]}}</strong></section></div>
    <div class="charts"><section><h3>医师职称分布</h3><TitleChart :rows="stats.byTitle"/></section>
    <section><h3>科室分布</h3><div class="pie" :style="{background:pie}"></div><p v-for="(d,i) in stats.byDepartment" :key="d.name"><span :style="{color:colors[i%5]}">●</span> {{d.name}}　{{d.total}} 人</p></section>
    </div></template></div>
</template>
<script>
import MenuIcon from '../../components/MenuIcon.vue'

export default {
  components:{MenuIcon,TitleChart:()=>import('../../components/TitleChart.vue')},
  data:()=>({stats:null,tips:['按名称查询药品，查看规格、所属公司和医保政策。','按城市查找销售地点，核对同名网点的详细地址。'],labels:{doctors:'医师',companies:'医药公司',drugs:'药品',pharmacies:'药店'},colors:['#1769aa','#1cb2a1','#e6a34d','#747acb','#57b3dd']}),
  async created(){if(this.features.dashboard)this.stats=await this.$api.get('/dashboard')},
  computed:{
    pie(){
      let start=0
      if(!this.stats.counts.doctors)return '#e5edf5'
      return 'conic-gradient('+this.stats.byDepartment.map((d,i)=>{
        let from=start
        start+=360*d.total/this.stats.counts.doctors
        return this.colors[i%5]+' '+from+'deg '+start+'deg'
      }).join(',')+')'
    }
  }
}
</script>
