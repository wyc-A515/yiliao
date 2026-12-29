import{c as n}from"./CatalogList-DyFaS_IU.js";import{r as a}from"./site-DYj0NUn1.js";import{r as t}from"./drug-DR3PJ3Ym.js";import"./index-DceWpNon.js";const e=a("/companies"),s={name:"CompanyList",components:{CatalogList:n},data:()=>({requests:e,drugs:t,company:null}),methods:{back(){this.company=null,this.$refs.companies.load()}}};s.template=`
<div>
  <CatalogList v-show="!company" ref="companies" :requests="requests" :list-params="{includeDrugCount:true}"
    entry-label="查看药品" @enter="company=$event">
    <el-table-column slot="columns" label="旗下药品" min-width="120">
      <template slot-scope="{row}">{{row.drugCount}} 种</template>
    </el-table-column>
  </CatalogList>
  <div v-if="company" class="related-view">
    <nav class="dir-path site-heading" aria-label="医药公司导航">
      <button @click="back"><i class="el-icon-arrow-left"></i> 返回公司列表</button>
      <i class="el-icon-arrow-right"></i>
      <h2>{{company.name}} · 旗下药品</h2>
      <span class="site-summary">共 <b>{{company.drugCount}}</b> 种药品</span>
    </nav>
    <CatalogList :requests="drugs" :scope="{path:'/drugs',filters:{companyId:company.id},empty:'该公司暂无登记药品'}"/>
  </div>
</div>
`;export{s as default};
