import{c as a}from"./CatalogList-DyFaS_IU.js";import{r as s}from"./city-Ds7zpB-N.js";import{r as o,c as r}from"./hospital-Hs-zdwsg.js";import{r as c}from"./doctor-rl_zOlKj.js";import{a as l}from"./site-DYj0NUn1.js";import{c as m}from"./SiteInventory-DW44c4j_.js";import"./index-DceWpNon.js";const e=[{path:"/hospitals",api:o,name:"医院",count:"hospitalCount",unit:"家"},{path:"/doctors",api:c,name:"医师",count:"doctorCount",unit:"人"},{path:"/sites",api:l,name:"药店",count:"pharmacyCount",unit:"家",public:!0}],p={name:"CityList",components:{CatalogList:a,DepartmentList:r,SiteInventory:m},data:()=>({requests:s,resources:e,city:null,active:null,entry:null}),computed:{scope(){const t={cityId:this.city.id};return this.active.path==="/sites"&&(t.pharmaciesOnly=!0),{path:this.active.path,filters:t,empty:this.city.name+"暂无登记"+this.active.name}}},methods:{enter(t,i){this.active=i||e.find(n=>this.admin||n.public),this.city=t},back(){this.city=null,this.$refs.cities.load()},exit(){this.entry=null,this.$refs.list.load()}}};p.template=`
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
