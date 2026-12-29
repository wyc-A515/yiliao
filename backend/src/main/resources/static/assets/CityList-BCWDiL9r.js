import{a,c as s}from"./CatalogList-CUCnijK2.js";import{r as o}from"./city-VcL9nhY4.js";import{r,c}from"./hospital-BEf4lwzh.js";import{r as l}from"./doctor-DA_rxcvq.js";import{c as m}from"./SiteInventory-Bl7ZuKXj.js";import"./index-ABPvhnBo.js";import"./SiteMap-Bz8LGzRn.js";const e=[{path:"/hospitals",api:r,name:"医院",count:"hospitalCount",unit:"家"},{path:"/doctors",api:l,name:"医师",count:"doctorCount",unit:"人"},{path:"/sites",api:a,name:"药店",count:"pharmacyCount",unit:"家",public:!0}],p={name:"CityList",components:{CatalogList:s,DepartmentList:c,SiteInventory:m},data:()=>({requests:o,resources:e,city:null,active:null,entry:null}),computed:{scope(){const t={cityId:this.city.id};return this.active.path==="/sites"&&(t.pharmaciesOnly=!0),{path:this.active.path,filters:t,empty:this.city.name+"暂无登记"+this.active.name}}},methods:{enter(t,i){this.active=i||e.find(n=>this.admin||n.public),this.city=t},back(){this.city=null,this.$refs.cities.load()},exit(){this.entry=null,this.$refs.list.load()}}};p.template=`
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
`;export{p as default};
