import{l as q,c as M,b as $,d as N}from"./site-DYj0NUn1.js";import"./index-DceWpNon.js";const D=[["沈阳市","2101",123.43,41.81,["甲市仁和医院","甲市松林医院"]],["大连市","2102",121.62,38.92,["乙市滨江医院","乙市明德医院"]],["鞍山市","2103",122.99,41.11,["丙市云山医院","丙市康宁医院"]]];function F(e,t,s,a,o,r){return new Promise((n,l)=>{const d=setTimeout(()=>l(Error(t+"查询超时")),15e3);e.plugin("AMap.PlaceSearch",()=>{new e.PlaceSearch({city:t,citylimit:!0,pageSize:30,pageIndex:1,extensions:"base"}).search(r?"综合医院":"大药房",(m,S)=>{var v,c,b,y,h,w;if(clearTimeout(d),m!=="complete")return l(Error(t+"高德查询失败"));const g=[],f=new Set;for(const i of S.poiList.pois){const k=+Number(((v=i.location)==null?void 0:v.lng)??((b=(c=i.location)==null?void 0:c.getLng)==null?void 0:b.call(c))).toFixed(7),I=+Number(((y=i.location)==null?void 0:y.lat)??((w=(h=i.location)==null?void 0:h.getLat)==null?void 0:w.call(h))).toFixed(7);Math.abs(k-a)<.65&&Math.abs(I-o)<.55&&(i.adcode&&!String(i.adcode).startsWith(s)||!i.name||f.has(i.name)||!i.address||typeof i.address!="string"||!i.name.match(r?/医院/:/药房|药店|药局|大药堂|医药连锁/)||/停车|门诊部|出入口|[东西南北正]门|住院部|急诊|楼$/.test(i.name)||(f.add(i.name),g.push({city:t,kind:r?"hospital":"site",name:i.name,address:[i.adname,i.address].filter(Boolean).join(" "),longitude:k,latitude:I})))}n(g)})})})}const x={data:()=>({groups:[],status:"",failed:!1,saving:!1}),computed:{selected(){return this.groups.flatMap(e=>e.chosen.map(t=>e.options[t]))},valid(){return this.selected.length===15&&this.selected.every(Boolean)&&new Set(this.selected.map(e=>e.longitude+","+e.latitude)).size===15}},created(){this.preview()},methods:{async preview(){this.groups=[],this.failed=!1,this.status="正在连接高德地图…";try{const e=await q(this.features.mapKey);for(const[t,s,a,o,r]of D)for(const n of[!0,!1]){if(this._isDestroyed)return;this.status="正在查找"+t+(n?"医院":"药店")+"…";const l=n?r:["惠民药店","康宁药店","仁和药店"],d=await F(e,t,s,a,o,n);if(d.length<l.length)throw Error(t+"可用地点不足");this.groups.push({city:t,kind:n?"hospital":"site",labels:l,options:d,chosen:l.map((u,m)=>m)}),await new Promise(u=>setTimeout(u,400))}this.status="已找到 6 家医院和 9 家药店。请为每个位置选择不同的地点。"}catch(e){this.failed=!0,this.status=e.message+"，数据库未修改。"}},async save(){if(!(!this.valid||this.saving)){this.saving=!0;try{await this.$api.post("/hospitals/demo-locations",this.selected),this.$message.success("已更新 3 座城市、6 家医院和 9 家药店"),this.$emit("done")}catch{this.status="请检查提示，刷新页面核对当前资料。"}finally{this.saving=!1}}}}};x.template=`
<el-dialog title="核对高德地点" :visible="true" width="min(840px, 94vw)" :close-on-click-modal="false" :show-close="!saving" @close="$emit('close')">
  <p>仅替换原始样例城市、医院和药店的名称与位置，保留原编号、科室、医师和库存。请逐项核对，地点不符时可更换候选。</p>
  <p role="status">{{status}}</p>
  <section v-for="g in groups" :key="g.city+g.kind" class="care-import">
    <strong>{{g.city}} · {{g.kind==='hospital'?'医院':'药店'}}</strong>
    <div v-for="(label,i) in g.labels" :key="label">
      <span>{{label}}</span>
      <el-select v-model="g.chosen[i]" filterable :disabled="saving">
        <el-option v-for="(p,k) in g.options" :key="k" :value="k" :label="p.name+' · '+p.address"/>
      </el-select>
    </div>
  </section>
  <div slot="footer">
    <el-button :disabled="saving" @click="$emit('close')">取消</el-button>
    <el-button v-if="failed" @click="preview">重新查询</el-button>
    <el-button type="primary" :disabled="!valid" :loading="saving" @click="save">确认替换 15 个地点</el-button>
  </div>
</el-dialog>
`;const p=e=>Number.isSafeInteger(+e)&&+e>0?+e:null,P={name:"MedicalDirectory",components:{SiteMap:M,LocationImport:x},data(){const e=this.$route.query;return{area:"沈阳市",keyword:"医院",mode:e.mode==="search"?"search":e.mode==="site"||e.drugId||this.$store.getters.user.role!=="ADMIN"?"site":"hospital",cityId:p(e.cityId),focusId:p(e.id),drugId:p(e.drugId),cities:[],rows:[],drugs:[],word:"",loading:!0,failed:!1,inStock:!0,seq:0,importing:!1}},computed:{demo(){return this.cities.some(e=>$(e.name))},cityName(){var e;return((e=this.cities.find(t=>t.id===this.cityId))==null?void 0:e.name)||""},visible(){return this.rows.filter(e=>(!this.focusId||e.id===this.focusId)&&(!this.cityId||e.cityId===this.cityId)&&(!this.drugId||!this.inStock||e.quantity>0)&&[e.name,e.address].join(" ").includes(this.word.trim()))}},created(){this.load()},beforeDestroy(){this.seq++},methods:{async all(e,t={}){const s=[];for(let a=1;;a++){const o=await this.$api.get(e,{params:{...t,page:a,size:50}});if(s.push(...o.items),!o.items.length||s.length>=o.total)return s}},async load(){const e=++this.seq;this.loading=!0,this.failed=!1;try{const[t,s,a]=await Promise.all([this.all("/cities"),N(),this.mode==="hospital"?this.all("/hospitals"):this.all("/sites",{drugId:this.drugId||void 0,pharmaciesOnly:!0})]);if(e!==this.seq)return;this.cities=t,this.drugs=s,this.rows=a}catch{e===this.seq&&(this.failed=!0)}finally{e===this.seq&&(this.loading=!1)}},refresh(){this.$emit("locations-changed"),this.importing=!1,this.clearFocus(),this.load()},clearFocus(){this.focusId=null,this.word=""},changeDrug(){this.clearFocus(),this.inStock=!0,this.load()},changeMode(){if(this.mode==="search"){this.cityName&&!$(this.cityName)&&(this.area=this.cityName);return}this.drugId=null,this.changeDrug()},enter(e){const t=this.mode==="hospital"?"/hospitals":"/sites";this.$router.push({path:t,query:{entry:e.id,drugId:this.drugId||void 0}})}}};P.template=`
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
`;export{P as default};
