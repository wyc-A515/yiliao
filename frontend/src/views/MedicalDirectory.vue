<template>
<section class="panel care-directory">
  <div class="care-heading"><h2>医疗地图</h2>
    <el-button v-if="admin&&demo" type="primary" plain @click="importing=true">替换示例地点</el-button>
  </div>
  <div class="care-toolbar">
    <el-radio-group v-model="mode" @change="changeMode">
      <el-radio-button v-if="admin" label="hospital">系统医院</el-radio-button>
      <el-radio-button label="site">系统药店</el-radio-button>
      <el-radio-button label="search">高德搜索</el-radio-button>
    </el-radio-group>
    <template v-if="mode!=='search'">
      <el-select v-model="cityId" clearable placeholder="全部城市" aria-label="选择城市" @change="clearFocus">
        <el-option v-for="c in cities" :key="c.id" :value="c.id" :label="c.name"/>
      </el-select>
      <el-select v-if="mode==='site'" v-model="drugId" filterable clearable placeholder="按药品查库存" aria-label="选择药品" @change="changeDrug">
        <el-option v-for="d in drugs" :key="d.id" :value="d.id" :label="d.name+' · '+d.spec"/>
      </el-select>
      <el-checkbox v-if="mode==='site'&&drugId" v-model="inStock">仅看有货</el-checkbox>
      <el-input v-model="word" clearable :placeholder="mode==='site'?'搜索店名或地址':'搜索医院或地址'" class="care-word"/>
      <el-button v-if="focusId" type="text" @click="clearFocus">显示同城全部</el-button>
    </template>
    <form v-else class="med-search" @submit.prevent="$refs.external.searchPlace(area,keyword)">
      <el-input aria-label="城市" placeholder="城市" v-model="area" maxlength="30"/>
      <el-input aria-label="地点名称" placeholder="搜索高德地点或地址" v-model="keyword" clearable maxlength="80"/>
      <el-button native-type="submit" type="primary" icon="el-icon-search">搜索</el-button>
    </form>
  </div>
  <div v-if="demo&&mode!=='search'" class="map-warning">示例城市没有真实位置，已隐藏原示例坐标。{{admin?'点击右上角「替换示例地点」导入高德地点。':'请联系管理员更新地点。'}}</div>
  <site-map v-if="mode==='search'" key="external" ref="external" :city="area" :initial-keyword="keyword"/>
  <div v-else v-loading="loading">
    <p v-if="failed">资料加载失败 <el-button @click="load">重试</el-button></p>
    <site-map v-else-if="!loading" :key="mode" :rows="visible" :city="cityName" :hospital="mode==='hospital'" directory @enter="enter"/>
  </div>
  <location-import v-if="importing" @close="importing=false" @done="refresh"/>
</section>
</template>
<script>
import SiteMap from './SiteMap.vue'
import LocationImport from './LocationImport.vue'
import {drugOptions} from '../api/site'
import {demoCity} from './SiteMap.js'
const id=x=>Number.isSafeInteger(+x)&&+x>0?+x:null
export default {
  name:'MedicalDirectory',
  components:{SiteMap,LocationImport},
  data(){const q=this.$route.query
    return {area:'沈阳市',keyword:'医院',mode:q.mode==='search'?'search':q.mode==='site'||q.drugId||this.$store.getters.user.role!=='ADMIN'?'site':'hospital',
      cityId:id(q.cityId),focusId:id(q.id),drugId:id(q.drugId),cities:[],rows:[],drugs:[],word:'',
      loading:true,failed:false,inStock:true,seq:0,importing:false}
  },
  computed:{
    demo(){return this.cities.some(c=>demoCity(c.name))},
    cityName(){return this.cities.find(c=>c.id===this.cityId)?.name||''},
    visible(){return this.rows.filter(r=>(!this.focusId||r.id===this.focusId)&&(!this.cityId||r.cityId===this.cityId)&&
      (!this.drugId||!this.inStock||r.quantity>0)&&[r.name,r.address].join(' ').includes(this.word.trim()))}
  },
  created(){this.load()},
  beforeDestroy(){this.seq++},
  methods:{
    async all(url,params={}){
      const rows=[]
      for(let page=1;;page++){
        const data=await this.$api.get(url,{params:{...params,page,size:50}})
        rows.push(...data.items)
        if(!data.items.length||rows.length>=data.total)return rows
      }
    },
    async load(){
      const seq=++this.seq
      this.loading=true;this.failed=false
      try{
        const [cities,drugs,rows]=await Promise.all([this.all('/cities'),drugOptions(),
          this.mode==='hospital'?this.all('/hospitals'):this.all('/sites',{drugId:this.drugId||undefined,pharmaciesOnly:true})])
        if(seq!==this.seq)return
        this.cities=cities;this.drugs=drugs;this.rows=rows
      }catch{if(seq===this.seq)this.failed=true}
      finally{if(seq===this.seq)this.loading=false}
    },
    refresh(){this.$emit('locations-changed');this.importing=false;this.clearFocus();this.load()},
    clearFocus(){this.focusId=null;this.word=''},
    changeDrug(){this.clearFocus();this.inStock=true;this.load()},
    changeMode(){
      if(this.mode==='search'){if(this.cityName&&!demoCity(this.cityName))this.area=this.cityName;return}
      this.drugId=null;this.changeDrug()
    },
    enter(row){
      const path=this.mode==='hospital'?'/hospitals':'/sites'
      this.$router.push({path,query:{entry:row.id,drugId:this.drugId||undefined}})
    }
  }
}
</script>