<template>
  <div>
    <CatalogList v-show="!city" ref="cities" :requests="requests" :list-params="{includeResources:true}"
      entry-label="查看资源" @enter="enter">
      <template slot="columns">
        <el-table-column v-for="item in resources" :key="item.path" :label="item.name" min-width="100">
          <template slot-scope="{row}">
            <button v-if="admin||item.public" class="hospital-link" @click="enter(row,item)"
              :aria-label="'查看'+row.name+item.name">
              {{row[item.count]}} {{item.unit}} <i class="el-icon-arrow-right"></i>
            </button>
            <span v-else>{{row[item.count]}} {{item.unit}}</span>
          </template>
        </el-table-column>
      </template>
    </CatalogList>
    <div v-if="city" v-show="!entry" class="related-view">
      <nav class="dir-path site-heading" aria-label="城市信息导航">
        <button @click="back"><i class="el-icon-arrow-left"></i> 返回城市列表</button>
        <i class="el-icon-arrow-right"></i>
        <h2>{{city.name}}医疗资源</h2>
      </nav>
      <CatalogList :key="active.path" ref="list" :requests="active.api" :scope="scope" @enter="entry=$event">
        <div slot="heading" class="hospital-tabs resource-tabs">
          <button v-for="item in resources" :key="item.path" :aria-pressed="active.path===item.path"
            :disabled="!admin&&!item.public" :title="admin||item.public?'':'仅管理员可查看名单'" @click="active=item">
            {{item.name}} <b>{{city[item.count]}} {{item.unit}}</b>
          </button>
        </div>
      </CatalogList>
    </div>
    <DepartmentList v-if="entry&&active.path==='/hospitals'" :hospital="entry" @exit="exit"/>
    <SiteInventory v-if="entry&&active.path==='/sites'" :site="entry" back-label="返回药店列表" @exit="exit"/>
  </div>
</template>
<script>
import CatalogList from '../../components/CatalogList.vue'
import requests from '../../api/city'
import hospitals from '../../api/hospital'
import doctors from '../../api/doctor'
import sites from '../../api/site'
import DepartmentList from '../department/DepartmentList.vue'
import SiteInventory from '../site/SiteInventory.vue'
const resources=[
  {path:'/hospitals',api:hospitals,name:'医院',count:'hospitalCount',unit:'家'},
  {path:'/doctors',api:doctors,name:'医师',count:'doctorCount',unit:'人'},
  {path:'/sites',api:sites,name:'药店',count:'pharmacyCount',unit:'家',public:true}
]
export default {
  name:'CityList',
  components:{CatalogList,DepartmentList,SiteInventory},
  data:()=>({requests,resources,city:null,active:null,entry:null}),
  computed:{
    scope(){
      const filters={cityId:this.city.id}
      if(this.active.path==='/sites')filters.pharmaciesOnly=true
      return {path:this.active.path,filters,empty:this.city.name+'暂无登记'+this.active.name}
    }
  },
  methods:{
    enter(city,item){
      this.active=item||resources.find(r=>this.admin||r.public)
      this.city=city
    },
    back(){
      this.city=null
      this.$refs.cities.load()
    },
    exit(){
      this.entry=null
      this.$refs.list.load()
    }
  }
}
</script>
