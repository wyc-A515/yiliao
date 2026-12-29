import{r as h,o as u,b as w}from"./index-DceWpNon.js";import{p,b as k,l as I,c as $,d as q}from"./site-DYj0NUn1.js";const y={props:{account:{type:Object,required:!0}},computed:{fields(){const{name:e,doctorNo:t,username:i,password:l}=this.account;return{医师姓名:e,医师编号:t,登录账号:i,初始密码:l}}},methods:{async copy(){const e=Object.entries(this.fields).map(([t,i])=>t+"："+i).join(`
`);try{await navigator.clipboard.writeText(e),this.$message.success("账号信息已复制")}catch{this.$message.warning("浏览器无法自动复制，请选中账号信息手动复制")}}}};y.template=`
<el-dialog title="医师账号创建成功" :visible="true" width="460px"
           :close-on-click-modal="false" @close="$emit('dismiss')">
  <div class="account-receipt">
    <p>初始密码仅在本次创建后显示，关闭后无法再次查看。请安全交给对应医师。</p>
    <dl>
      <template v-for="(value,label) in fields">
        <dt :key="label">{{label}}</dt>
        <dd :key="label+'-value'">{{value}}</dd>
      </template>
    </dl>
    <small>复制内容包含密码，交接后请清理剪贴板。</small>
  </div>
  <div slot="footer">
    <el-button @click="copy">复制信息</el-button>
    <el-button type="primary" @click="$emit('dismiss')">确认关闭</el-button>
  </div>
</el-dialog>
`;const v={props:{city:String,initial:Object,hospital:Boolean},data(){return{query:this.initial.name||"",results:[],selected:null,ready:!1,status:"",error:"",seq:0}},async mounted(){if(k(this.city)){this.error="示例城市没有真实位置，请先在医疗地图替换示例地点。";return}if(!this.features.mapKey){this.error="尚未配置高德地图，可手动填写。";return}try{const e=await I(this.features.mapKey);if(this._isDestroyed)return;const t=p(this.initial);this._map=new e.Map(this.$refs.canvas,{zoom:t?16:12,viewMode:"2D",...t?{center:t}:{}}),this._map.on("click",i=>this.pick(i.lnglat)),this.ready=!0,t?this.choose({name:this.initial.name,address:this.initial.address,longitude:t[0],latitude:t[1]},!1):this._map.setCity(this.city)}catch{this.error="地图加载失败，请检查网络或手动填写。"}},beforeDestroy(){var e;this.cancel(),(e=this._map)==null||e.destroy()},methods:{clearSearch(){var t;this.cancel(),this.results=[],(t=this._map)==null||t.clearMap();const e=p(this.initial);this._map&&e?this.choose({name:this.initial.name,address:this.initial.address,longitude:e[0],latitude:e[1]},!1):this.selected=null},showResults(){this.selected=null,this._map.clearMap();const e=this.results.map((t,i)=>this.mark(t,String(i+1)));this._map.add(e),this._map.setFitView(e,!1,[46,40,40,40],16)},cancel(){this.$emit("pending",!1),clearTimeout(this._timer),this.seq++,this.status=""},begin(e){return this.cancel(),this.selected=null,this.$emit("pending",!0),this.status=e,this.seq},mark(e,t){const i=new window.AMap.Marker({position:p(e),bubble:!1,label:{content:t,direction:"top"}});return i.on("click",()=>this.choose(e)),i},choose(e,t=!0){this.cancel(),this.selected=e,this._map.clearMap(),this._map.add([this.mark(e,"已选")]),this._map.setZoomAndCenter(16,p(e)),t&&this.$emit("select",e)},pick(e){const t={longitude:+e.getLng().toFixed(7),latitude:+e.getLat().toFixed(7),address:""},i=this.begin("正在获取详细地址…");this.results=[],this._map.clearMap(),this._map.add([new window.AMap.Marker({position:p(t),bubble:!1})]);const l=s=>{var r,a;if(i!==this.seq)return;const o=((r=s==null?void 0:s.addressComponent)==null?void 0:r.city)||((a=s==null?void 0:s.addressComponent)==null?void 0:a.province);if(typeof o=="string"&&o&&o!==this.city){this.cancel(),this._map.clearMap(),this.status="所选位置不在"+this.city+"，请重新选点。";return}t.address=(s==null?void 0:s.formattedAddress)||"",this.choose(t)};this._timer=setTimeout(()=>l(),8e3),window.AMap.plugin("AMap.Geocoder",()=>{if(i===this.seq){if(!window.AMap.Geocoder)return l();new window.AMap.Geocoder({city:this.city}).getAddress(p(t),(s,o)=>l(s==="complete"?o==null?void 0:o.regeocode:null))}})},search(){const e=this.query.trim();if(!this.ready||!e)return this.$message.warning("请输入地点名称或地址");const t=this.begin("正在查找地点…");this.results=[],this._map.clearMap();const i=l=>{t===this.seq&&(this.cancel(),this.status=l)};this._timer=setTimeout(()=>i("查询超时，请重试或直接在地图上选点。"),12e3),window.AMap.plugin("AMap.PlaceSearch",()=>{t===this.seq&&new window.AMap.PlaceSearch({city:this.city,citylimit:!0,pageSize:15,pageIndex:1}).search(e,(l,s)=>{var o;if(t===this.seq){if(l!=="complete"&&l!=="no_data")return i("地点搜索失败，请重试。");if(this.results=(((o=s==null?void 0:s.poiList)==null?void 0:o.pois)||[]).filter(r=>r.location&&(!r.cityname||r.cityname===this.city)).map(r=>{var a,c,n,d;return{name:r.name,address:[r.adname,r.address].filter(Boolean).join(" "),longitude:+Number(r.location.lng??((c=(a=r.location).getLng)==null?void 0:c.call(a))).toFixed(7),latitude:+Number(r.location.lat??((d=(n=r.location).getLat)==null?void 0:d.call(n))).toFixed(7)}}).filter(p),!this.results.length)return i("当前城市未找到地点，请换个关键词。");this.cancel(),this.status="点击列表或地图上的编号选择地点。",this.showResults()}})})}}};v.template=`
<div class="place-picker">
  <form class="place-query" @submit.prevent="search">
    <strong><i class="el-icon-location-outline"></i> {{city}}</strong>
    <el-input v-model="query" clearable @clear="clearSearch" maxlength="80" aria-label="查找地点" :placeholder="hospital?'输入医院名称或地址':'输入药店、网点名称或地址'"/>
    <el-button native-type="submit" type="primary" icon="el-icon-search" :disabled="!ready">搜索</el-button>
  </form>
  <div class="place-grid">
    <div ref="canvas" class="place-canvas" v-loading="!ready&&!error"></div>
    <div v-if="results.length&&!selected" class="place-results">
      <button v-for="(row,i) in results" type="button" :key="i" :aria-pressed="selected===row" @click="choose(row)">
        <b>{{i+1}}. {{row.name}}</b><span>{{row.address}}</span>
      </button>
    </div>
  </div>
  <div class="place-summary" role="status">
    <button type="button" v-if="selected&&results.length" class="place-again" @click="showResults">重选搜索结果</button>
    <span v-if="error">{{error}}</span>
    <span v-else-if="status">{{status}}</span>
    <template v-else-if="selected">
      <strong>{{selected.name||'地图选点'}}</strong>
      <span>{{selected.address||'未获取到地址，请手动填写。'}}</span>
      <small>{{selected.longitude}}，{{selected.latitude}}</small>
    </template>
    <span v-else>点击地图定位，或搜索地点自动填写名称和地址。</span>
  </div>
</div>
`;const g={props:{url:String},computed:{valid(){return/^https:\/\/www\.nhsa\.gov\.cn\/art\/\d{4}\/\d{1,2}\/\d{1,2}\/art_\d+_\d+\.html$/.test(this.url)}}};g.template=`
<a v-if="valid" class="official-link" :href="url" target="_blank" rel="noopener noreferrer" title="在新标签页打开国家医保局原文">查看原文
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
    <path d="M6 3H2v11h11V9M8 2h6v6M14 2 6 10"/>
  </svg>
</a>
`;const f=()=>({hospitalId:"",name:"",doctorNo:"",companyId:"",cityId:"",drugId:""}),S={components:{SiteMap:$,LocationPicker:v,AccountCreated:y,OfficialLink:g},props:{requests:{type:Object,required:!0},selectedCity:Object,scope:Object,entryLabel:String,listParams:Object},data(){var e;return{path:((e=this.scope)==null?void 0:e.path)||this.$route.path,refs:h,optional:u,options:{},rows:[],total:0,page:1,size:10,filters:f(),applied:{},seq:0,loading:!1,loadFailed:!1,saving:!1,mode:"",open:!1,form:{},summary:null,locating:!1,coordsOpen:!1,drugChoices:[],confirmPassword:"",receipt:null,legacy:"",titles:["住院医师","主治医师","副主任医师","主任医师"],errors:{},file:null,preview:"",map:!1,stamp:Date.now()}},computed:{locationForm(){return(this.isSite||this.path==="/hospitals")&&["add","edit"].includes(this.mode)},pickerCity(){var e;return((e=(this.options.cityId||[]).find(t=>t.id===this.form.cityId))==null?void 0:e.name)||""},canManage(){return this.admin&&!this.scope},operationWidth(){return this.entryLabel?this.admin?this.path==="/cities"?140:190:100:this.path==="/hospitals"?this.canManage?226:148:this.canManage?this.isDoctor?232:162:80},isDoctor(){return this.path==="/doctors"},isInsurance(){return this.path==="/insurance-policies"},passwordKey(){return this.isDoctor?this.mode==="add"?"initialPassword":this.mode==="reset"?"newPassword":"":""},isSite(){return this.path==="/sites"},emptyText(){return this.loadFailed?"加载失败，请重新查询":this.scope&&!this.loading&&!this.applied.name&&!this.applied.doctorNo&&!this.applied.drugId?this.scope.empty:this.isSite?this.loading?"正在查询网点…":this.summary?this.selectedCity&&!this.summary.inCity?this.selectedCity.name+"暂无销售网点":this.applied.drugId?"当前条件下没有网点登记该药品":this.applied.name?"未找到匹配的网点，请更换名称或重置筛选":"暂无销售网点":"网点加载失败，请重新查询":"没有符合条件的记录"},visibleFields(){if(this.path==="/hospitals")return{name:"医院名称",cityId:"所属城市",address:"医院地址（可选）"};if(!this.isSite)return this.fields;const e={name:"网点名称",cityId:"所属城市",address:"详细地址"};return this.mode!=="view"&&this.fields.isPharmacy&&(e.isPharmacy="是否药店"),e},config(){return w[this.path]},fields(){const e={...this.config.fields};return this.features.dashboard||delete e.isPharmacy,e},columns(){const e={...this.fields};return this.isSite?{name:"网点名称"}:(delete e.longitude,delete e.latitude,this.scope&&(delete e.cityId,delete e.companyId),this.isDoctor&&!this.scope&&(e.username="登录名"),this.path==="/hospitals"&&(e.departmentCount="科室数",e.doctorCount="医师数"),e)},selector(){return this.path==="/company-policies"?"companyId":""},title(){var e;return(e=this.menus.find(t=>t.path===this.path))==null?void 0:e.meta.title},modalTitle(){return this.mode==="reset"?"重置医师密码":this.config.title+" · "+({add:"新增",edit:"编辑",view:"详情"}[this.mode]||"")},image(){return this.preview||(this.form.imageUrl?this.form.imageUrl+"?t="+this.stamp:"")}},created(){if(this.isSite){q().then(t=>{this.drugChoices=t}).catch(()=>{});const e=this.scope?null:Number(this.$route.query.drugId);Number.isSafeInteger(e)&&e>0&&(this.filters.drugId=e)}(this.selectedCity||this.scope)&&(this.applied=this.queryFilters()),this.load(),this.selector&&this.optionsFor(this.selector),this.canManage&&this.isDoctor&&this.$route.query.new&&this.show("add")},activated(){if(this._returnDetail){const e=this._returnDetail;this._returnDetail=null,this.show("view",{id:e})}},beforeDestroy(){this.seq++,this.receipt=null,this.clear()},methods:{applyPlace(e){if(e){for(const t of["name","address","longitude","latitude"])t==="name"&&!e.name||(this.$set(this.form,t,e[t]),this.$delete(this.errors,t));this.coordsOpen=!1}},requiredField(e){return!u.includes(e)&&!(this.path==="/hospitals"&&e==="address")},locate(e){this.open&&this.mode==="view"&&(this._returnDetail=e.id,this.open=!1);const i={mode:this.isSite||this.path==="/drugs"||this.path==="/cities"&&!this.admin?"site":"hospital"};this.path==="/drugs"?i.drugId=e.id:this.path==="/cities"?i.cityId=e.id:(i.cityId=e.cityId,i.id=this.isDoctor?e.hospitalId:e.id),this.$router.push({path:"/map",query:i})},optionLabel(e,t){return this.isSite||this.path==="/hospitals"?t.name:(e==="hospitalId"&&!this.isDoctor?t.cityName+" · ":"")+t.name+" #"+t.id},prerequisite(e){return this.selectedCity&&this.mode==="add"&&e==="cityId"?this.selectedCity.name:this.isDoctor&&e==="hospitalId"&&!this.form.cityId?"请先选择城市":this.isDoctor&&e==="departmentId"&&!this.form.hospitalId?"请先选择医院":""},emptyOptions(e){return e==="hospitalId"?"暂无医院，请先在医院管理中添加":e==="departmentId"?"暂无科室，请在医院管理中进入该院添加":"暂无数据"},choices(e){const t=this.options[e]||[];return this.isDoctor&&e==="hospitalId"?t.filter(i=>i.cityId===this.form.cityId):this.isDoctor&&e==="departmentId"?t.filter(i=>i.hospitalId===this.form.hospitalId):t},referenceChanged(e){e==="cityId"&&(this.isSite||this.path==="/hospitals")&&(this.locating=!1,this.$set(this.form,"longitude",null),this.$set(this.form,"latitude",null)),this.$delete(this.errors,e),this.isDoctor&&(e==="cityId"&&(this.$set(this.form,"hospitalId",null),this.$delete(this.errors,"hospitalId")),(e==="cityId"||e==="hospitalId")&&(this.$set(this.form,"departmentId",null),this.$delete(this.errors,"departmentId")))},display(e,t){return this.isDoctor&&t==="hospitalId"&&!e.hospitalId?"待补充":t==="isPharmacy"?e[t]?"是":"否":h[t]?e[t.replace("Id","Name")]??"未关联":e[t]??"—"},async optionsFor(e){let t=[];for(let i=1;;i++){const l=await this.$api.get(h[e],{params:{size:50,page:i}});if(t.push(...l.items),t.length>=l.total||!l.items.length)break}this.$set(this.options,e,t)},queryFilters(){var t;const e=Object.fromEntries(Object.entries(this.filters).filter(([,i])=>i));return this.selectedCity&&(e.cityId=this.selectedCity.id),{...e,...(t=this.scope)==null?void 0:t.filters}},search(e=!1){e&&(this.filters=f()),this.applied=this.queryFilters(),this.isSite&&!this.scope&&String(this.applied.drugId||"")!==String(this.$route.query.drugId||"")&&this.$router.replace({path:"/sites",query:this.applied.drugId?{drugId:this.applied.drugId}:{}}),this.load(1)},async load(e=this.page){const t=++this.seq;this.loading=!0,this.loadFailed=!1,this.isSite&&(this.summary=null);try{const i=await this.requests.list({...this.listParams,...this.applied,page:e,size:this.size});if(t!==this.seq)return;if(!i.items.length&&e>1)return this.load(Math.max(1,Math.ceil(i.total/this.size)));this.rows=i.items,this.isSite&&(this.summary=i.summary),this.total=i.total,this.page=e,this.stamp=Date.now()}catch{t===this.seq&&(this.loadFailed=!0,this.rows=[],this.total=0)}finally{t===this.seq&&(this.loading=!1)}},fieldError(e,t){(e==="longitude"||e==="latitude")&&(this.coordsOpen=!0),this.$set(this.errors,e,t),this.$nextTick(()=>{const i=this.$el.querySelector(".el-form-item.is-error, .field-error"),l=(i==null?void 0:i.querySelector("input,textarea"))||(i==null?void 0:i.parentElement.querySelector(".drug-image-controls button"));l==null||l.focus(),i==null||i.scrollIntoView({block:"nearest"})})},async recover(e){var t;((t=e.response)==null?void 0:t.status)===404&&!this._isDestroyed&&(this.open=!1,await this.load())},resetImage(){this.preview&&URL.revokeObjectURL(this.preview),this.preview="",this.file=null,this.$delete(this.errors,"image")},clear(){this.locating=!1,this.resetImage(),this.errors={},this.confirmPassword="",this.form={},this.legacy=""},async show(e,t={}){try{this.clear(),this.mode=e,this.coordsOpen=!1;const i=t.id?await this.requests.detail(t.id):{...this.applied,...t};if(e==="edit"||e==="add"){const l=Object.keys(this.fields).filter(s=>h[s]);await Promise.all(l.map(this.optionsFor))}this.isDoctor&&e==="edit"&&(i.departmentId||(this.legacy=i.departmentName),this.titles.includes(i.title)||(i.title=null)),this.form={...i},this.open=!0}catch(i){await this.recover(i)}},selectImage(e){const t=e.target.files[0];if(e.target.value="",!!t){if(!/\.(png|jpe?g)$/i.test(t.name)||!t.size||t.size>5242880)return this.fieldError("image","请选择不超过 5 MB 的 JPEG 或 PNG 图片");this.resetImage(),this.file=t,this.preview=URL.createObjectURL(t)}},async save(){var o,r;if(this.saving||this.locating)return;const e=this.form.id,t=this.mode==="reset";let i=t?["newPassword"]:Object.keys(this.fields);!e&&this.path==="/doctors"&&i.push("username","initialPassword"),this.errors={};const l={username:"登录名",initialPassword:"初始密码",newPassword:"新密码"};let s={};for(const a of i){const c=this.form[a];if(this.requiredField(a)&&!String(c??"").trim())return this.fieldError(a,(h[a]?"请选择":"请填写")+(this.fields[a]||l[a]));s[a]=c??null}if(this.passwordKey){if(!this.confirmPassword)return this.fieldError("confirmPassword","请再次输入密码");if(this.confirmPassword!==s[this.passwordKey])return this.fieldError("confirmPassword","两次输入的密码不一致")}if(this.path==="/drugs"){const a=new FormData;Object.entries(s).forEach(([c,n])=>a.append(c,n??"")),this.file&&a.append("image",this.file),s=a}this.saving=!0;try{const a=await(t?this.requests.reset(e,s):this.requests.save(e,s));if(this._isDestroyed)return;this.isDoctor&&!e&&s.initialPassword&&(this.receipt={name:a.name,doctorNo:a.doctorNo,username:a.username,password:s.initialPassword}),this.open=!1,this.clear(),this.receipt||this.$message.success(t?"密码已重置，旧会话已失效":"保存成功"),await this.load()}catch(a){const c=((o=a.response)==null?void 0:o.data)||{},n=[413,415].includes((r=a.response)==null?void 0:r.status)?"image":c.field;if(i.includes(n)||n==="image"){if(this.fieldError(n,c.message),h[n]){const d=this.form,m=d[n];await this.optionsFor(n),d===this.form&&d[n]===m&&!this.choices(n).some(b=>b.id===m)&&(this.$set(d,n,null),this.referenceChanged(n),this.$set(this.errors,n,c.message))}}else n?this.$message.error(c.message):await this.recover(a)}finally{this.saving=!1}},async remove(e){try{const t=this.isSite?e.name+"（"+e.cityName+" "+e.address+"）":e.name+"（ID "+e.id+"）";await this.$confirm("确认删除"+t+"吗？","删除确认",{confirmButtonText:"确认删除",cancelButtonText:"取消",type:"warning"}),await this.requests.remove(e.id),this.$message.success("删除成功"),this.load()}catch(t){await this.recover(t)}}}};S.template=`
<div :class="{'site-directory':isSite,'policy-directory':isInsurance}">
  <nav v-if="selectedCity" class="dir-path site-heading" :aria-label="isSite?'销售地点导航':'医院管理导航'">
    <button @click="$emit('back')"><i class="el-icon-arrow-left"></i> 返回城市列表</button>
    <i class="el-icon-arrow-right"></i>
    <h2>{{selectedCity.name}}{{isSite?'销售网点':'医院列表'}}</h2>
    <span v-if="!isSite&&!loading" class="site-summary" aria-live="polite">
      {{applied.name?'匹配':'共'}} <b>{{total}}</b> 家医院
    </span>
    <span v-if="summary" class="site-summary" aria-live="polite">
      {{applied.drugId?'匹配':'共'}} <b>{{applied.drugId?total:summary.inCity}}</b> 家网点
    </span>
  </nav>
  <h2 v-else-if="!scope">{{title}}</h2>
  <p v-if="isInsurance" class="policy-note">各城市共用国家医保政策。点击标题查看站内内容，点击“查看原文”打开国家医保局官网。</p>
  <section class="panel">
  <slot name="heading"/>
  <div class="filters">
    <el-select v-if="selector" clearable filterable v-model="filters[selector]" @change="search()" :placeholder="selector==='cityId'?'全部城市':selector==='hospitalId'?'全部医院':'全部公司'">
      <el-option v-for="o in options[selector]" :key="o.id" :label="optionLabel(selector,o)" :value="o.id"></el-option>
    </el-select>
    <el-select v-if="isSite" v-model="filters.drugId" clearable filterable placeholder="全部药品" @change="search()">
      <el-option v-for="d in drugChoices" :key="d.id" :value="d.id" :label="d.name+' · '+d.spec" :title="d.companyName">{{d.name}} · {{d.spec}} · {{d.companyName}}</el-option>
    </el-select>
    <el-input v-if="path==='/doctors'" v-model="filters.doctorNo" placeholder="医师编号" clearable @keyup.enter.native="search()"></el-input>
    <el-input v-model="filters.name" :placeholder="isSite?'搜索网点名称':'输入'+fields.name" clearable @clear="(selectedCity||scope||entryLabel)&&search()" @keyup.enter.native="search()"></el-input>
    <el-button type="primary" icon="el-icon-search" @click="search()">查询</el-button><el-button @click="search(true)">重置</el-button>
    <div class="space"></div><el-button v-if="selectedCity" @click="map=!map">{{map?'返回列表':'高德地图'}}</el-button>
    <el-button v-if="canManage" type="primary" icon="el-icon-plus" @click="show('add')">{{isSite?'新增网点':selectedCity?'新增医院':isDoctor?'登记医师':'新增'}}</el-button>
  </div>
  <site-map v-if="map" :rows="rows" :city="selectedCity.name" :hospital="!isSite" :editable="canManage" @enter="map=false;$emit('enter',$event)" @add="show('add',$event)" @edit="show('edit',$event)"></site-map>
  <el-table v-else-if="isInsurance" :data="rows" v-loading="loading" row-key="id" empty-text="未找到相关政策">
    <el-table-column label="政策文件" min-width="300">
      <template slot-scope="s">
        <button class="policy-title" @click="show('view',s.row)">{{s.row.name}}</button>
        <div class="policy-meta"><span>{{s.row.type}}</span>{{s.row.publisher}}</div>
      </template>
    </el-table-column>
    <el-table-column label="发布日期" width="120">
      <template slot-scope="s">{{s.row.publishedOn||'—'}}</template>
    </el-table-column>
    <el-table-column label="操作" :width="admin?206:122">
      <template slot-scope="s">
        <div class="policy-actions">
          <OfficialLink v-if="s.row.sourceUrl" :url="s.row.sourceUrl"/>
          <el-button v-else type="text" @click="show('view',s.row)">查看详情</el-button>
          <template v-if="admin">
            <el-button type="text" @click="show('edit',s.row)">编辑</el-button>
            <el-button type="text" class="danger" @click="remove(s.row)">删除</el-button>
          </template>
        </div>
      </template>
    </el-table-column>
  </el-table>
  <el-table v-else :data="rows" v-loading="loading" :empty-text="emptyText" row-key="id">
    <el-table-column v-if="!isSite&&!scope" prop="id" label="ID" width="64"></el-table-column>
    <el-table-column v-for="(label,k) in columns" :key="k" :label="label" :min-width="k==='name'?140:108" show-overflow-tooltip>
      <template slot-scope="s">
        <button v-if="k==='name'&&(path==='/cities'||isSite||path==='/hospitals')" class="hospital-link" @click="$emit('enter',s.row)">{{s.row.name}}</button>
        <button v-else-if="scope&&k==='name'" class="hospital-link" @click="show('view',s.row)">{{s.row.name}}</button>
        <template v-else>{{display(s.row,k)}}</template>
      </template>
    </el-table-column>
    <slot name="columns"/>
    <el-table-column v-if="isDoctor||isSite||['/drugs','/hospitals','/cities'].includes(path)" label="地图" width="106">
      <template slot-scope="s">
        <el-button type="text" :disabled="isDoctor&&!s.row.hospitalId" @click="locate(s.row)">{{isDoctor?'所在医院':path==='/drugs'?'地图找药':'查看位置'}}</el-button>
      </template>
    </el-table-column>
    <el-table-column v-if="isSite" label="详细地址" min-width="180">
      <template slot-scope="s">
        <span class="site-address">{{s.row.address}}</span>
      </template>
    </el-table-column>
    <el-table-column v-if="isSite" :label="applied.drugId?'所选药品库存':'本店药品'" width="142">
      <template slot-scope="s">
        <el-button type="text" class="open-stock" @click="$emit('enter',s.row)">
          {{applied.drugId?(s.row.quantity===0?'缺货':'剩余 '+s.row.quantity+' 件'):'药品清单 · '+s.row.drugCount+' 种'}} <i class="el-icon-arrow-right"></i>
        </el-button>
      </template>
    </el-table-column>
    <el-table-column label="操作" fixed="right" :width="operationWidth">
      <template slot-scope="s">
      <el-button v-if="path==='/hospitals'" type="text" @click="$emit('enter',s.row)">进入医院</el-button>
      <el-button v-if="entryLabel" type="text" @click="$emit('enter',s.row)">{{entryLabel}}</el-button>
      <el-button v-else type="text" @click="show('view',s.row)">详情</el-button>
      <template v-if="canManage"><el-button type="text" v-if="path!=='/cities'" @click="show('edit',s.row)">编辑</el-button>
      <el-button type="text" v-if="path==='/doctors'" @click="show('reset',s.row)">重置密码</el-button>
      <el-button type="text" class="danger" @click="remove(s.row)">删除</el-button></template></template>
    </el-table-column>
  </el-table>
  <el-pagination :total="total" :current-page="page" :page-size="size" :page-sizes="[10,20,50]" layout="total, sizes, prev, pager, next" @current-change="load" @size-change="size=$event;load(1)"></el-pagination>
  </section>
  <el-dialog :visible.sync="open" :title="modalTitle" :custom-class="locationForm?'location-dialog':''" :top="locationForm?'6vh':'15vh'" :width="locationForm?'1080px':isInsurance||(isDoctor&&mode!=='reset')?'640px':'540px'" :close-on-click-modal="false" :show-close="!saving" :close-on-press-escape="!saving" @closed="clear">
    <template v-if="open">
    <article v-if="isInsurance&&mode==='view'" class="policy-article">
      <h3>{{form.name}}</h3>
      <div class="policy-meta"><span>{{form.type}}</span>{{form.publisher}}</div>
      <p class="policy-dates"><span v-if="form.publishedOn">发布于 {{form.publishedOn}}</span><span v-if="form.effectiveOn">{{form.effectiveOn}} 起施行</span></p>
      <p class="policy-text">{{form.content}}</p>
      <OfficialLink :url="form.sourceUrl"/>
    </article>
    <div v-else-if="mode==='view'" class="detail">
      <p v-for="(label,k) in visibleFields" :key="k"><b>{{label}}</b><span>{{display(form,k)}}</span></p>
      <p v-if="isDoctor"><b>登录名</b><span>{{form.username}}</span></p>
      <p v-if="form.insuranceContent"><b>政策内容</b><span>{{form.insuranceContent}} <OfficialLink :url="form.insuranceUrl"/></span></p>
    </div>
    <div v-else :class="{'location-editor':locationForm}">
    <location-picker v-if="locationForm&&pickerCity" :key="form.cityId" :city="pickerCity" :initial="form" :hospital="!isSite" @select="applyPlace" @pending="locating=$event"/>
    <el-form label-position="top" :class="{'doctor-form':isDoctor&&mode!=='reset','policy-form':isInsurance}">
      <p class="doctor-hint" v-if="isDoctor&&mode==='edit'">
        <template v-if="legacy">原科室为“{{legacy}}”，请补充所属医院并确认科室。</template>
        <template v-else>请依次选择城市、医院和科室。请在医院管理中添加医院，进入医院后可新增科室。</template>
      </p>
      <p v-if="mode==='reset'">{{form.doctorNo}}　{{form.name}}　（{{form.username}}）</p>
      <template v-else>
      <el-form-item v-for="(label,k) in visibleFields" :key="k" :class="{'wide':isInsurance&&['name','content','sourceUrl'].includes(k)}" :label="label" :error="errors[k]" :required="requiredField(k)">
        <el-select v-if="isDoctor&&k==='title'" v-model="form.title" @input="$delete(errors,k)" placeholder="请选择职称">
          <el-option v-for="item in titles" :key="item" :label="item" :value="item"/>
        </el-select>
        <el-select v-else-if="refs[k]" v-model="form[k]" @change="referenceChanged(k)" filterable
                   :clearable="k==='insuranceId'" :disabled="!!prerequisite(k)"
                   :placeholder="prerequisite(k)||'请选择'+label.replace('所属','')"
                   :no-data-text="emptyOptions(k)">
          <el-option v-for="o in choices(k)" :key="o.id" :label="optionLabel(k,o)" :value="o.id"></el-option>
        </el-select>
        <template v-else-if="k==='isPharmacy'"><el-switch v-model="form[k]" @input="$delete(errors,k)"></el-switch> 计入首页药店统计</template>
        <el-input v-else-if="k==='publishedOn'||k==='effectiveOn'" type="date" v-model="form[k]" @input="$delete(errors,k)"></el-input>
        <el-input v-else-if="k==='sourceUrl'" placeholder="粘贴国家医保局文章地址 https://www.nhsa.gov.cn/art/…" v-model.trim="form[k]" @input="$delete(errors,k)"></el-input>
        <el-input v-else :type="['description','content'].includes(k)?'textarea':'text'" :rows="5" v-model="form[k]" @input="$delete(errors,k)"></el-input>
      </el-form-item>
      <template v-if="isSite||path==='/hospitals'">
        <el-button type="text" :aria-expanded="coordsOpen" :icon="coordsOpen?'el-icon-arrow-down':'el-icon-arrow-right'" @click="coordsOpen=!coordsOpen">
          地图坐标{{form.longitude!=null&&form.latitude!=null?' · 已填写':''}}
        </el-button>
        <div v-if="coordsOpen" class="site-coords">
          <el-form-item v-for="k in ['longitude','latitude']" :key="k" :label="fields[k]" :error="errors[k]">
            <el-input v-model="form[k]" :placeholder="k==='longitude'?'−180 至 180':'−90 至 90'" @input="$delete(errors,k)"/>
          </el-form-item>
        </div>
      </template>
      <el-form-item v-if="isDoctor&&mode==='add'" class="doctor-login" label="登录名" :error="errors.username" required>
        <el-input v-model="form.username" @input="$delete(errors,'username')"></el-input>
      </el-form-item>
      </template>
      <template v-if="passwordKey">
        <el-form-item :label="mode==='reset'?'新密码':'初始密码'" :error="errors[passwordKey]" required>
          <el-input type="password" v-model="form[passwordKey]" auto-complete="new-password"
                    @input="$delete(errors,passwordKey);$delete(errors,'confirmPassword')"></el-input>
        </el-form-item>
        <el-form-item :label="mode==='reset'?'确认新密码':'确认初始密码'" :error="errors.confirmPassword" required>
          <el-input type="password" v-model="confirmPassword" auto-complete="new-password" placeholder="请再次输入密码"
                    @input="$delete(errors,'confirmPassword')"></el-input>
        </el-form-item>
      </template>
    </el-form>
    </div>
    <template v-if="path==='/drugs'">
      <template v-if="mode==='view'">
        <img v-if="image" :src="image" alt="药品图片" class="preview">
        <p v-else>暂无图片</p>
      </template>
      <div v-else class="drug-image" role="group" aria-labelledby="drug-image-title">
        <div id="drug-image-title">药品图片（选填）</div>
        <div class="drug-image-controls">
          <img v-if="image" :src="image" :alt="file?'待保存的药品图片':'当前药品图片'">
          <input ref="imageInput" hidden type="file" accept=".jpg,.jpeg,.png" @change="selectImage">
          <el-button type="primary" plain icon="el-icon-upload2" :disabled="saving" @click="$refs.imageInput.click()">{{image?'更换图片':'上传图片'}}</el-button>
          <el-button v-if="file" type="text" :disabled="saving" @click="resetImage">{{form.imageUrl?'恢复原图':'移除图片'}}</el-button>
          <span>支持 JPEG、PNG，最大 5 MB</span>
        </div>
        <p v-if="errors.image" class="field-error" role="alert">{{errors.image}}</p>
      </div>
    </template>
    </template>
    <div slot="footer">
      <el-button @click="open=false" :disabled="saving">{{mode==='view'?'关闭':'取消'}}</el-button>
      <el-button v-if="mode==='view'&&(isSite||path==='/hospitals'||path==='/drugs'||(isDoctor&&form.hospitalId))" @click="locate(form)">{{path==='/drugs'?'地图找药':isDoctor?'定位所在医院':'地图导航'}}</el-button>
      <el-button v-if="isSite&&mode==='view'" type="primary" @click="open=false;$emit('enter',form)">查看药品清单</el-button>
      <el-button v-if="path==='/drugs'&&mode==='view'" type="primary" @click="$router.push({path:'/sites',query:{drugId:form.id}})">按城市查询销售地点</el-button>
      <el-button v-if="mode!=='view'" type="primary" :disabled="locating" :loading="saving" @click="save">{{mode==='reset'?'确认重置':'保存'}}</el-button></div>
  </el-dialog>
  <AccountCreated v-if="receipt" :account="receipt" @dismiss="receipt=null"/>
</div>
`;export{S as c};
