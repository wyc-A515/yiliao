<template>
  <div>
    <div v-if="!city" class="site-cities">
      <h2>{{hospitals?'医院管理':admin?'销售地点':'销售地点查询'}}</h2>
      <section class="panel" v-loading="loading">
        <div class="filters">
          <h3>{{drugId&&drugName ? drugName+'的销售城市' : '选择城市'}}</h3>
          <el-button v-if="drugId" type="text" @click="showAll">查看全部城市</el-button>
          <div class="space"></div>
          <el-input v-model="keyword" placeholder="搜索城市名称" clearable
            @clear="search" @keyup.enter.native="search"></el-input>
          <el-button type="primary" icon="el-icon-search" @click="search">查询</el-button>
          <el-button @click="keyword='';search()">重置</el-button>
        </div>
        <div v-if="failed" class="dir-empty">城市加载失败　<el-button @click="loadCities(page)">重试</el-button></div>
        <div v-else-if="!cities.length&&!loading" class="dir-empty">
          <template v-if="filter">未找到匹配的城市</template>
          <template v-else-if="drugId">暂无网点登记该药品</template>
          <template v-else>暂无城市　<el-button v-if="admin" type="text" @click="$router.push('/cities')">前往城市信息添加</el-button></template>
        </div>
        <div v-else class="dir-grid">
          <article v-for="item in cities" :key="item.id">
            <button class="dir-card" @click="city=item">
              <span class="dir-symbol"><MenuIcon path="/cities"/></span>
              <strong>{{item.name}}</strong>
              <span v-if="hospitals">{{item.hospitalCount}} 家医院</span>
              <span v-else>{{item.siteCount}} 家网点{{drugId?'登记了该药品':''}}</span>
              <b>{{hospitals?'查看医院':'查看网点'}} <i class="el-icon-arrow-right"></i></b>
            </button>
          </article>
        </div>
        <el-pagination v-if="total>10" :current-page="page" :page-size="10" :total="total"
          layout="total,prev,pager,next" @current-change="loadCities"></el-pagination>
      </section>
    </div>
    <CatalogList v-else v-show="!entry" ref="list" :requests="requests" :selected-city="city"
      @back="backToCities" @enter="entry=$event"/>
    <slot v-if="entry" :entry="entry" :exit="exit"/>
  </div>
</template>
<script>
import CatalogList from './CatalogList.vue'
import MenuIcon from './MenuIcon.vue'
import cityApi from '../api/city'
export default {
  name:'CityDirectory',
  components:{CatalogList,MenuIcon},
  props:{requests:{type:Object,required:true},hospitals:Boolean},
  data:()=>({entry:null,city:null,cities:[],page:1,total:0,keyword:'',filter:'',
    drugName:'',loading:false,failed:false,seq:0}),
  computed:{
    drugId(){
      if(this.hospitals)return undefined
      const id=Number(this.$route.query.drugId)
      return Number.isSafeInteger(id)&&id>0?id:undefined
    }
  },
  async created(){
    const id=Number(this.$route.query.entry)
    if(Number.isSafeInteger(id)&&id>0){
      try{
        const row=await this.requests.detail(id)
        this.city={id:row.cityId,name:row.cityName}
        this.entry=row
        return
      }catch{}
    }
    this.loadCities(1)
  },
  methods:{
    async showAll(){
      await this.$router.replace({path:'/sites'})
      this.keyword=''
      this.search()
    },
    search(){
      this.filter=this.keyword.trim()
      this.loadCities(1)
    },
    async loadCities(page){
      const seq=++this.seq
      this.loading=true
      this.failed=false
      try{
        const params={name:this.filter,page,size:10}
        const result=this.hospitals
          ?await this.$api.get('/hospitals/cities',{params})
          :await cityApi.list({...params,includeSiteCount:true,drugId:this.drugId})
        if(seq!==this.seq)return
        if(!result.items.length&&page>1)return this.loadCities(Math.max(1,Math.ceil(result.total/10)))
        this.cities=result.items
        this.drugName=result.drugName||''
        this.total=result.total
        this.page=page
      }catch{if(seq===this.seq)this.failed=true}
      finally{if(seq===this.seq)this.loading=false}
    },
    backToCities(){
      this.city=null
      this.drugName=''
      this.cities=[]
      this.loadCities(this.page)
    },
    exit(){
      this.entry=null
      this.$refs.list.load()
    }
  }
}
</script>
