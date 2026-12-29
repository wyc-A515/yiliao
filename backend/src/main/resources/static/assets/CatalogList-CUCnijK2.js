import{a,o as u,r as c,b}from"./index-ABPvhnBo.js";import w from"./SiteMap-Bz8LGzRn.js";const v={props:{account:{type:Object,required:!0}},computed:{fields(){const{name:e,doctorNo:t,username:i,password:r}=this.account;return{医师姓名:e,医师编号:t,登录账号:i,初始密码:r}}},methods:{async copy(){const e=Object.entries(this.fields).map(([t,i])=>t+"："+i).join(`
`);try{await navigator.clipboard.writeText(e),this.$message.success("账号信息已复制")}catch{this.$message.warning("浏览器无法自动复制，请选中账号信息手动复制")}}}};v.template=`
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
`;const y={props:{url:String},computed:{valid(){return/^https:\/\/www\.nhsa\.gov\.cn\/art\/\d{4}\/\d{1,2}\/\d{1,2}\/art_\d+_\d+\.html$/.test(this.url)}}};y.template=`
<a v-if="valid" class="official-link" :href="url" target="_blank" rel="noopener noreferrer" title="在新标签页打开国家医保局原文">查看原文
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
    <path d="M6 3H2v11h11V9M8 2h6v6M14 2 6 10"/>
  </svg>
</a>
`;function k(e){return{list:t=>a.get(e,{params:t}),detail:t=>a.get(e+"/"+t),remove:t=>a.delete(e+"/"+t),save:(t,i)=>a({formRequest:!0,url:t?e+"/"+t:e,method:t?"put":"post",data:i})}}const O=k("/sites");function S(e){const t="/sites/"+e+"/drugs";return{list:()=>a.get(t),add:(i,r)=>a.post(t+"/"+i,{quantity:r}),change:(i,r,n)=>a.put(t+"/"+i,{quantity:r,previous:n}),remove:i=>a.delete(t+"/"+i.id,{params:{previous:i.quantity}})}}async function I(){const e=[];for(let t=1;;t++){const i=await a.get("/drugs",{params:{page:t,size:50}});if(e.push(...i.items),e.length>=i.total||!i.items.length)return e}}const f=()=>({hospitalId:"",name:"",doctorNo:"",companyId:"",cityId:"",drugId:""}),$={components:{SiteMap:w,AccountCreated:v,OfficialLink:y},props:{requests:{type:Object,required:!0},selectedCity:Object,scope:Object,entryLabel:String,listParams:Object},data(){var e;return{path:((e=this.scope)==null?void 0:e.path)||this.$route.path,refs:c,optional:u,options:{},rows:[],total:0,page:1,size:10,filters:f(),applied:{},seq:0,loading:!1,loadFailed:!1,saving:!1,mode:"",open:!1,form:{},summary:null,coordsOpen:!1,drugChoices:[],confirmPassword:"",receipt:null,legacy:"",titles:["住院医师","主治医师","副主任医师","主任医师"],errors:{},file:null,preview:"",map:!1,stamp:Date.now()}},computed:{canManage(){return this.admin&&!this.scope},operationWidth(){return this.entryLabel?this.admin?this.path==="/cities"?140:190:100:this.path==="/hospitals"?this.canManage?226:148:this.canManage?this.isDoctor?232:162:80},isDoctor(){return this.path==="/doctors"},isInsurance(){return this.path==="/insurance-policies"},passwordKey(){return this.isDoctor?this.mode==="add"?"initialPassword":this.mode==="reset"?"newPassword":"":""},isSite(){return this.path==="/sites"},emptyText(){return this.loadFailed?"加载失败，请重新查询":this.scope&&!this.loading&&!this.applied.name&&!this.applied.doctorNo&&!this.applied.drugId?this.scope.empty:this.isSite?this.loading?"正在查询网点…":this.summary?this.selectedCity&&!this.summary.inCity?this.selectedCity.name+"暂无销售网点":this.applied.drugId?"当前条件下没有网点登记该药品":this.applied.name?"未找到匹配的网点，请更换名称或重置筛选":"暂无销售网点":"网点加载失败，请重新查询":"没有符合条件的记录"},visibleFields(){if(!this.isSite)return this.fields;const e={name:"网点名称",cityId:"所属城市",address:"详细地址"};return this.mode!=="view"&&this.fields.isPharmacy&&(e.isPharmacy="是否药店"),e},config(){return b[this.path]},fields(){const e={...this.config.fields};return this.features.dashboard||delete e.isPharmacy,e},columns(){const e={...this.fields};return this.isSite?{name:"网点名称"}:(delete e.longitude,delete e.latitude,this.scope&&(delete e.cityId,delete e.companyId),this.isDoctor&&!this.scope&&(e.username="登录名"),this.path==="/hospitals"&&(e.departmentCount="科室数",e.doctorCount="医师数"),e)},selector(){return this.path==="/company-policies"?"companyId":""},title(){var e;return(e=this.menus.find(t=>t.path===this.path))==null?void 0:e.meta.title},modalTitle(){return this.mode==="reset"?"重置医师密码":this.config.title+" · "+({add:"新增",edit:"编辑",view:"详情"}[this.mode]||"")},image(){return this.preview||(this.form.imageUrl?this.form.imageUrl+"?t="+this.stamp:"")}},created(){if(this.isSite){I().then(t=>{this.drugChoices=t}).catch(()=>{});const e=this.scope?null:Number(this.$route.query.drugId);Number.isSafeInteger(e)&&e>0&&(this.filters.drugId=e)}(this.selectedCity||this.scope)&&(this.applied=this.queryFilters()),this.load(),this.selector&&this.optionsFor(this.selector),this.canManage&&this.isDoctor&&this.$route.query.new&&this.show("add")},beforeDestroy(){this.seq++,this.receipt=null,this.clear()},methods:{optionLabel(e,t){return this.isSite?t.name:(e==="hospitalId"&&!this.isDoctor?t.cityName+" · ":"")+t.name+" #"+t.id},prerequisite(e){return this.selectedCity&&this.mode==="add"&&e==="cityId"?this.selectedCity.name:this.isDoctor&&e==="hospitalId"&&!this.form.cityId?"请先选择城市":this.isDoctor&&e==="departmentId"&&!this.form.hospitalId?"请先选择医院":""},emptyOptions(e){return e==="hospitalId"?"暂无医院，请先在医院管理中添加":e==="departmentId"?"暂无科室，请在医院管理中进入该院添加":"暂无数据"},choices(e){const t=this.options[e]||[];return this.isDoctor&&e==="hospitalId"?t.filter(i=>i.cityId===this.form.cityId):this.isDoctor&&e==="departmentId"?t.filter(i=>i.hospitalId===this.form.hospitalId):t},referenceChanged(e){this.$delete(this.errors,e),this.isDoctor&&(e==="cityId"&&(this.$set(this.form,"hospitalId",null),this.$delete(this.errors,"hospitalId")),(e==="cityId"||e==="hospitalId")&&(this.$set(this.form,"departmentId",null),this.$delete(this.errors,"departmentId")))},display(e,t){return this.isDoctor&&t==="hospitalId"&&!e.hospitalId?"待补充":t==="isPharmacy"?e[t]?"是":"否":c[t]?e[t.replace("Id","Name")]??"未关联":e[t]??"—"},async optionsFor(e){let t=[];for(let i=1;;i++){const r=await this.$api.get(c[e],{params:{size:50,page:i}});if(t.push(...r.items),t.length>=r.total||!r.items.length)break}this.$set(this.options,e,t)},queryFilters(){var t;const e=Object.fromEntries(Object.entries(this.filters).filter(([,i])=>i));return this.selectedCity&&(e.cityId=this.selectedCity.id),{...e,...(t=this.scope)==null?void 0:t.filters}},search(e=!1){e&&(this.filters=f()),this.applied=this.queryFilters(),this.isSite&&!this.scope&&String(this.applied.drugId||"")!==String(this.$route.query.drugId||"")&&this.$router.replace({path:"/sites",query:this.applied.drugId?{drugId:this.applied.drugId}:{}}),this.load(1)},async load(e=this.page){const t=++this.seq;this.loading=!0,this.loadFailed=!1,this.isSite&&(this.summary=null);try{const i=await this.requests.list({...this.listParams,...this.applied,page:e,size:this.size});if(t!==this.seq)return;if(!i.items.length&&e>1)return this.load(Math.max(1,Math.ceil(i.total/this.size)));this.rows=i.items,this.isSite&&(this.summary=i.summary),this.total=i.total,this.page=e,this.stamp=Date.now()}catch{t===this.seq&&(this.loadFailed=!0,this.rows=[],this.total=0)}finally{t===this.seq&&(this.loading=!1)}},fieldError(e,t){(e==="longitude"||e==="latitude")&&(this.coordsOpen=!0),this.$set(this.errors,e,t),this.$nextTick(()=>{const i=this.$el.querySelector(".el-form-item.is-error, .field-error"),r=(i==null?void 0:i.querySelector("input,textarea"))||(i==null?void 0:i.parentElement.querySelector(".drug-image-controls button"));r==null||r.focus(),i==null||i.scrollIntoView({block:"nearest"})})},async recover(e){var t;((t=e.response)==null?void 0:t.status)===404&&!this._isDestroyed&&(this.open=!1,await this.load())},resetImage(){this.preview&&URL.revokeObjectURL(this.preview),this.preview="",this.file=null,this.$delete(this.errors,"image")},clear(){this.resetImage(),this.errors={},this.confirmPassword="",this.form={},this.legacy=""},async show(e,t={}){try{this.clear(),this.mode=e,this.coordsOpen=t.longitude!=null&&e==="add";const i=t.id?await this.requests.detail(t.id):{...this.applied,...t};if(e==="edit"||e==="add"){const r=Object.keys(this.fields).filter(n=>c[n]);await Promise.all(r.map(this.optionsFor))}this.isDoctor&&e==="edit"&&(i.departmentId||(this.legacy=i.departmentName),this.titles.includes(i.title)||(i.title=null)),this.form={...i},this.open=!0}catch(i){await this.recover(i)}},selectImage(e){const t=e.target.files[0];if(e.target.value="",!!t){if(!/\.(png|jpe?g)$/i.test(t.name)||!t.size||t.size>5242880)return this.fieldError("image","请选择不超过 5 MB 的 JPEG 或 PNG 图片");this.resetImage(),this.file=t,this.preview=URL.createObjectURL(t)}},async save(){var p,m;if(this.saving)return;const e=this.form.id,t=this.mode==="reset";let i=t?["newPassword"]:Object.keys(this.fields);!e&&this.path==="/doctors"&&i.push("username","initialPassword"),this.errors={};const r={username:"登录名",initialPassword:"初始密码",newPassword:"新密码"};let n={};for(const s of i){const o=this.form[s];if(!u.includes(s)&&!String(o??"").trim())return this.fieldError(s,(c[s]?"请选择":"请填写")+(this.fields[s]||r[s]));n[s]=o??null}if(this.passwordKey){if(!this.confirmPassword)return this.fieldError("confirmPassword","请再次输入密码");if(this.confirmPassword!==n[this.passwordKey])return this.fieldError("confirmPassword","两次输入的密码不一致")}if(this.path==="/drugs"){const s=new FormData;Object.entries(n).forEach(([o,l])=>s.append(o,l??"")),this.file&&s.append("image",this.file),n=s}this.saving=!0;try{const s=await(t?this.requests.reset(e,n):this.requests.save(e,n));if(this._isDestroyed)return;this.isDoctor&&!e&&n.initialPassword&&(this.receipt={name:s.name,doctorNo:s.doctorNo,username:s.username,password:n.initialPassword}),this.open=!1,this.clear(),this.receipt||this.$message.success(t?"密码已重置，旧会话已失效":"保存成功"),await this.load()}catch(s){const o=((p=s.response)==null?void 0:p.data)||{},l=[413,415].includes((m=s.response)==null?void 0:m.status)?"image":o.field;if(i.includes(l)||l==="image"){if(this.fieldError(l,o.message),c[l]){const d=this.form,h=d[l];await this.optionsFor(l),d===this.form&&d[l]===h&&!this.choices(l).some(g=>g.id===h)&&(this.$set(d,l,null),this.referenceChanged(l),this.$set(this.errors,l,o.message))}}else l?this.$message.error(o.message):await this.recover(s)}finally{this.saving=!1}},async remove(e){try{const t=this.isSite?e.name+"（"+e.cityName+" "+e.address+"）":e.name+"（ID "+e.id+"）";await this.$confirm("确认删除"+t+"吗？","删除确认",{confirmButtonText:"确认删除",cancelButtonText:"取消",type:"warning"}),await this.requests.remove(e.id),this.$message.success("删除成功"),this.load()}catch(t){await this.recover(t)}}}};$.template=`\r
<div :class="{'site-directory':isSite,'policy-directory':isInsurance}">\r
  <nav v-if="selectedCity" class="dir-path site-heading" :aria-label="isSite?'销售地点导航':'医院管理导航'">\r
    <button @click="$emit('back')"><i class="el-icon-arrow-left"></i> 返回城市列表</button>\r
    <i class="el-icon-arrow-right"></i>\r
    <h2>{{selectedCity.name}}{{isSite?'销售网点':'医院列表'}}</h2>\r
    <span v-if="!isSite&&!loading" class="site-summary" aria-live="polite">\r
      {{applied.name?'匹配':'共'}} <b>{{total}}</b> 家医院\r
    </span>\r
    <span v-if="summary" class="site-summary" aria-live="polite">\r
      {{applied.drugId?'匹配':'共'}} <b>{{applied.drugId?total:summary.inCity}}</b> 家网点\r
    </span>\r
  </nav>\r
  <h2 v-else-if="!scope">{{title}}</h2>\r
  <p v-if="isInsurance" class="policy-note">甲市、乙市、丙市共用国家医保政策。点击标题查看站内内容，点击“查看原文”打开国家医保局官网。</p>\r
  <section class="panel">\r
  <slot name="heading"/>\r
  <div class="filters">\r
    <el-select v-if="selector" clearable filterable v-model="filters[selector]" @change="search()" :placeholder="selector==='cityId'?'全部城市':selector==='hospitalId'?'全部医院':'全部公司'">\r
      <el-option v-for="o in options[selector]" :key="o.id" :label="optionLabel(selector,o)" :value="o.id"></el-option>\r
    </el-select>\r
    <el-select v-if="isSite" v-model="filters.drugId" clearable filterable placeholder="全部药品" @change="search()">\r
      <el-option v-for="d in drugChoices" :key="d.id" :value="d.id" :label="d.name+' · '+d.spec" :title="d.companyName">{{d.name}} · {{d.spec}} · {{d.companyName}}</el-option>\r
    </el-select>\r
    <el-input v-if="path==='/doctors'" v-model="filters.doctorNo" placeholder="医师编号" clearable @keyup.enter.native="search()"></el-input>\r
    <el-input v-model="filters.name" :placeholder="isSite?'搜索网点名称':'输入'+fields.name" clearable @clear="(selectedCity||scope||entryLabel)&&search()" @keyup.enter.native="search()"></el-input>\r
    <el-button type="primary" icon="el-icon-search" @click="search()">查询</el-button><el-button @click="search(true)">重置</el-button>\r
    <div class="space"></div><el-button v-if="selectedCity&&features.mapKey" @click="map=!map">{{map?'返回列表':'高德地图'}}</el-button>\r
    <el-button v-if="canManage" type="primary" icon="el-icon-plus" @click="show('add')">{{isSite?'新增网点':selectedCity?'新增医院':isDoctor?'登记医师':'新增'}}</el-button>\r
  </div>\r
  <site-map v-if="map" :rows="rows" :city="selectedCity.name" :hospital="!isSite" :editable="canManage&&isSite" @enter="map=false;$emit('enter',$event)" @add="show('add',$event)" @edit="show('edit',$event)"></site-map>\r
  <el-table v-else-if="isInsurance" :data="rows" v-loading="loading" row-key="id" empty-text="未找到相关政策">\r
    <el-table-column label="政策文件" min-width="300">\r
      <template slot-scope="s">\r
        <button class="policy-title" @click="show('view',s.row)">{{s.row.name}}</button>\r
        <div class="policy-meta"><span>{{s.row.type}}</span>{{s.row.publisher}}</div>\r
      </template>\r
    </el-table-column>\r
    <el-table-column label="发布日期" width="120">\r
      <template slot-scope="s">{{s.row.publishedOn||'—'}}</template>\r
    </el-table-column>\r
    <el-table-column label="操作" :width="admin?206:122">\r
      <template slot-scope="s">\r
        <div class="policy-actions">\r
          <OfficialLink v-if="s.row.sourceUrl" :url="s.row.sourceUrl"/>\r
          <el-button v-else type="text" @click="show('view',s.row)">查看详情</el-button>\r
          <template v-if="admin">\r
            <el-button type="text" @click="show('edit',s.row)">编辑</el-button>\r
            <el-button type="text" class="danger" @click="remove(s.row)">删除</el-button>\r
          </template>\r
        </div>\r
      </template>\r
    </el-table-column>\r
  </el-table>\r
  <el-table v-else :data="rows" v-loading="loading" :empty-text="emptyText" row-key="id">\r
    <el-table-column v-if="!isSite&&!scope" prop="id" label="ID" width="64"></el-table-column>\r
    <el-table-column v-for="(label,k) in columns" :key="k" :label="label" :min-width="k==='name'?140:108" show-overflow-tooltip>\r
      <template slot-scope="s">\r
        <button v-if="k==='name'&&(path==='/cities'||isSite||path==='/hospitals')" class="hospital-link" @click="$emit('enter',s.row)">{{s.row.name}}</button>\r
        <button v-else-if="scope&&k==='name'" class="hospital-link" @click="show('view',s.row)">{{s.row.name}}</button>\r
        <template v-else>{{display(s.row,k)}}</template>\r
      </template>\r
    </el-table-column>\r
    <slot name="columns"/>\r
    <el-table-column v-if="isSite" label="详细地址" min-width="180">\r
      <template slot-scope="s">\r
        <span class="site-address">{{s.row.address}}</span>\r
      </template>\r
    </el-table-column>\r
    <el-table-column v-if="isSite" :label="applied.drugId?'所选药品库存':'本店药品'" width="142">\r
      <template slot-scope="s">\r
        <el-button type="text" class="open-stock" @click="$emit('enter',s.row)">\r
          {{applied.drugId?(s.row.quantity===0?'缺货':'剩余 '+s.row.quantity+' 件'):'药品清单 · '+s.row.drugCount+' 种'}} <i class="el-icon-arrow-right"></i>\r
        </el-button>\r
      </template>\r
    </el-table-column>\r
    <el-table-column label="操作" fixed="right" :width="operationWidth">\r
      <template slot-scope="s">\r
      <el-button v-if="path==='/hospitals'" type="text" @click="$emit('enter',s.row)">进入医院</el-button>\r
      <el-button v-if="entryLabel" type="text" @click="$emit('enter',s.row)">{{entryLabel}}</el-button>\r
      <el-button v-else type="text" @click="show('view',s.row)">详情</el-button>\r
      <template v-if="canManage"><el-button type="text" v-if="path!=='/cities'" @click="show('edit',s.row)">编辑</el-button>\r
      <el-button type="text" v-if="path==='/doctors'" @click="show('reset',s.row)">重置密码</el-button>\r
      <el-button type="text" class="danger" @click="remove(s.row)">删除</el-button></template></template>\r
    </el-table-column>\r
  </el-table>\r
  <el-pagination :total="total" :current-page="page" :page-size="size" :page-sizes="[10,20,50]" layout="total, sizes, prev, pager, next" @current-change="load" @size-change="size=$event;load(1)"></el-pagination>\r
  </section>\r
  <el-dialog :visible.sync="open" :title="modalTitle" :width="isInsurance||(isDoctor&&mode!=='reset')?'640px':'540px'" :close-on-click-modal="false" :show-close="!saving" :close-on-press-escape="!saving" @closed="clear">\r
    <template v-if="open">\r
    <article v-if="isInsurance&&mode==='view'" class="policy-article">\r
      <h3>{{form.name}}</h3>\r
      <div class="policy-meta"><span>{{form.type}}</span>{{form.publisher}}</div>\r
      <p class="policy-dates"><span v-if="form.publishedOn">发布于 {{form.publishedOn}}</span><span v-if="form.effectiveOn">{{form.effectiveOn}} 起施行</span></p>\r
      <p class="policy-text">{{form.content}}</p>\r
      <OfficialLink :url="form.sourceUrl"/>\r
    </article>\r
    <div v-else-if="mode==='view'" class="detail">\r
      <p v-for="(label,k) in visibleFields" :key="k"><b>{{label}}</b><span>{{display(form,k)}}</span></p>\r
      <p v-if="isDoctor"><b>登录名</b><span>{{form.username}}</span></p>\r
      <p v-if="form.insuranceContent"><b>政策内容</b><span>{{form.insuranceContent}} <OfficialLink :url="form.insuranceUrl"/></span></p>\r
      <div v-if="path==='/drugs'&&form.insuranceId" class="doctor-hint">药品与政策的关联仅供教学演示，不代表该药品实际可报销。</div>\r
    </div>\r
    <el-form v-else label-position="top" :class="{'doctor-form':isDoctor&&mode!=='reset','policy-form':isInsurance}">\r
      <p class="doctor-hint" v-if="isDoctor&&mode==='edit'">\r
        <template v-if="legacy">原科室为“{{legacy}}”，请补充所属医院并确认科室。</template>\r
        <template v-else>请依次选择城市、医院和科室。请在医院管理中添加医院，进入医院后可新增科室。</template>\r
      </p>\r
      <p v-if="mode==='reset'">{{form.doctorNo}}　{{form.name}}　（{{form.username}}）</p>\r
      <template v-else>\r
      <el-form-item v-for="(label,k) in visibleFields" :key="k" :class="{'wide':isInsurance&&['name','content','sourceUrl'].includes(k)}" :label="label" :error="errors[k]" :required="!optional.includes(k)">\r
        <el-select v-if="isDoctor&&k==='title'" v-model="form.title" @input="$delete(errors,k)" placeholder="请选择职称">\r
          <el-option v-for="item in titles" :key="item" :label="item" :value="item"/>\r
        </el-select>\r
        <el-select v-else-if="refs[k]" v-model="form[k]" @change="referenceChanged(k)" filterable\r
                   :clearable="k==='insuranceId'" :disabled="!!prerequisite(k)"\r
                   :placeholder="prerequisite(k)||'请选择'+label.replace('所属','')"\r
                   :no-data-text="emptyOptions(k)">\r
          <el-option v-for="o in choices(k)" :key="o.id" :label="optionLabel(k,o)" :value="o.id"></el-option>\r
        </el-select>\r
        <template v-else-if="k==='isPharmacy'"><el-switch v-model="form[k]" @input="$delete(errors,k)"></el-switch> 计入首页药店统计</template>\r
        <el-input v-else-if="k==='publishedOn'||k==='effectiveOn'" type="date" v-model="form[k]" @input="$delete(errors,k)"></el-input>\r
        <el-input v-else-if="k==='sourceUrl'" placeholder="粘贴国家医保局文章地址 https://www.nhsa.gov.cn/art/…" v-model.trim="form[k]" @input="$delete(errors,k)"></el-input>\r
        <el-input v-else :type="['description','content'].includes(k)?'textarea':'text'" :rows="5" v-model="form[k]" @input="$delete(errors,k)"></el-input>\r
      </el-form-item>\r
      <template v-if="isSite">\r
        <el-button type="text" :aria-expanded="coordsOpen" :icon="coordsOpen?'el-icon-arrow-down':'el-icon-arrow-right'" @click="coordsOpen=!coordsOpen">\r
          地图坐标（可选）{{form.longitude!=null&&form.latitude!=null?' · 已填写':''}}\r
        </el-button>\r
        <div v-if="coordsOpen" class="site-coords">\r
          <el-form-item v-for="k in ['longitude','latitude']" :key="k" :label="fields[k]" :error="errors[k]">\r
            <el-input v-model="form[k]" :placeholder="k==='longitude'?'−180 至 180':'−90 至 90'" @input="$delete(errors,k)"/>\r
          </el-form-item>\r
        </div>\r
      </template>\r
      <el-form-item v-if="isDoctor&&mode==='add'" class="doctor-login" label="登录名" :error="errors.username" required>\r
        <el-input v-model="form.username" @input="$delete(errors,'username')"></el-input>\r
      </el-form-item>\r
      </template>\r
      <template v-if="passwordKey">\r
        <el-form-item :label="mode==='reset'?'新密码':'初始密码'" :error="errors[passwordKey]" required>\r
          <el-input type="password" v-model="form[passwordKey]" auto-complete="new-password"\r
                    @input="$delete(errors,passwordKey);$delete(errors,'confirmPassword')"></el-input>\r
        </el-form-item>\r
        <el-form-item :label="mode==='reset'?'确认新密码':'确认初始密码'" :error="errors.confirmPassword" required>\r
          <el-input type="password" v-model="confirmPassword" auto-complete="new-password" placeholder="请再次输入密码"\r
                    @input="$delete(errors,'confirmPassword')"></el-input>\r
        </el-form-item>\r
      </template>\r
    </el-form>\r
    <template v-if="path==='/drugs'">\r
      <template v-if="mode==='view'">\r
        <img v-if="image" :src="image" alt="药品图片" class="preview">\r
        <p v-else>暂无图片</p>\r
      </template>\r
      <div v-else class="drug-image" role="group" aria-labelledby="drug-image-title">\r
        <div id="drug-image-title">药品图片（选填）</div>\r
        <div class="drug-image-controls">\r
          <img v-if="image" :src="image" :alt="file?'待保存的药品图片':'当前药品图片'">\r
          <input ref="imageInput" hidden type="file" accept=".jpg,.jpeg,.png" @change="selectImage">\r
          <el-button type="primary" plain icon="el-icon-upload2" :disabled="saving" @click="$refs.imageInput.click()">{{image?'更换图片':'上传图片'}}</el-button>\r
          <el-button v-if="file" type="text" :disabled="saving" @click="resetImage">{{form.imageUrl?'恢复原图':'移除图片'}}</el-button>\r
          <span>支持 JPEG、PNG，最大 5 MB</span>\r
        </div>\r
        <p v-if="errors.image" class="field-error" role="alert">{{errors.image}}</p>\r
      </div>\r
    </template>\r
    </template>\r
    <div slot="footer"><el-button @click="open=false" :disabled="saving">{{mode==='view'?'关闭':'取消'}}</el-button>\r
      <el-button v-if="isSite&&mode==='view'" type="primary" @click="open=false;$emit('enter',form)">查看药品清单</el-button>\r
      <el-button v-if="path==='/drugs'&&mode==='view'" type="primary" @click="$router.push({path:'/sites',query:{drugId:form.id}})">按城市查询销售地点</el-button>\r
      <el-button v-if="mode!=='view'" type="primary" :loading="saving" @click="save">{{mode==='reset'?'确认重置':'保存'}}</el-button></div>\r
  </el-dialog>\r
  <AccountCreated v-if="receipt" :account="receipt" @dismiss="receipt=null"/>\r
</div>\r
`;export{O as a,$ as c,I as d,S as i,k as r};
