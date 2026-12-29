<template>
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
</template>
<script>
import {catalog,refs,optional} from '../catalog'
import AccountCreated from './AccountCreated.vue'
import LocationPicker from './LocationPicker.vue'
import SiteMap from '../views/SiteMap.vue'
import OfficialLink from '../views/insurance/OfficialLink.vue'
import {drugOptions} from '../api/site'
const empty=()=>({hospitalId:'',name:'',doctorNo:'',companyId:'',cityId:'',drugId:''})
export default {
  components:{SiteMap,LocationPicker,AccountCreated,OfficialLink},
  props:{requests:{type:Object,required:true},selectedCity:Object,scope:Object,entryLabel:String,listParams:Object},
  data(){return {path:this.scope?.path||this.$route.path,refs,optional,options:{},rows:[],total:0,page:1,size:10,
    filters:empty(),applied:{},seq:0,loading:false,loadFailed:false,saving:false,mode:'',open:false,form:{},
    summary:null,locating:false,coordsOpen:false,drugChoices:[],confirmPassword:'',
    receipt:null,legacy:'',titles:['住院医师','主治医师','副主任医师','主任医师'],errors:{},file:null,preview:'',map:false,stamp:Date.now()}},
  computed:{
    locationForm(){return (this.isSite||this.path==='/hospitals')&&['add','edit'].includes(this.mode)},
    pickerCity(){return (this.options.cityId||[]).find(c=>c.id===this.form.cityId)?.name||''},
    canManage(){return this.admin&&!this.scope},
    operationWidth(){
      if(this.entryLabel)return this.admin?(this.path==='/cities'?140:190):100
      if(this.path==='/hospitals')return this.canManage?226:148
      return this.canManage?(this.isDoctor?232:162):80
    },
    isDoctor(){return this.path==='/doctors'},
    isInsurance(){return this.path==='/insurance-policies'},
    passwordKey(){
      if(!this.isDoctor)return ''
      return this.mode==='add'?'initialPassword':this.mode==='reset'?'newPassword':''
    },
    isSite(){return this.path==='/sites'},
    emptyText(){
      if(this.loadFailed)return '加载失败，请重新查询'
      if(this.scope&&!this.loading&&!this.applied.name&&!this.applied.doctorNo&&!this.applied.drugId)return this.scope.empty
      if(!this.isSite)return '没有符合条件的记录'
      if(this.loading)return '正在查询网点…'
      if(!this.summary)return '网点加载失败，请重新查询'
      if(this.selectedCity&&!this.summary.inCity)return this.selectedCity.name+'暂无销售网点'
      if(this.applied.drugId)return '当前条件下没有网点登记该药品'
      return this.applied.name?'未找到匹配的网点，请更换名称或重置筛选':'暂无销售网点'
    },
    visibleFields(){
      if(this.path==='/hospitals')return {name:'医院名称',cityId:'所属城市',address:'医院地址（可选）'}
      if(!this.isSite)return this.fields
      const fields={name:'网点名称',cityId:'所属城市',address:'详细地址'}
      if(this.mode!=='view'&&this.fields.isPharmacy)fields.isPharmacy='是否药店'
      return fields
    },
    config(){return catalog[this.path]},
    fields(){const f={...this.config.fields}
      if(!this.features.dashboard)delete f.isPharmacy
      return f},
    columns(){const f={...this.fields}
      if(this.isSite)return {name:'网点名称'}
      delete f.longitude
      delete f.latitude
      if(this.scope){
        delete f.cityId
        delete f.companyId
      }
      if(this.isDoctor&&!this.scope)f.username='登录名'
      if(this.path==='/hospitals'){f.departmentCount='科室数';f.doctorCount='医师数'}
      return f},
    selector(){return this.path==='/company-policies'?'companyId':''},
    title(){return this.menus.find(m=>m.path===this.path)?.meta.title},
    modalTitle(){return this.mode==='reset'?'重置医师密码':this.config.title+' · '+({add:'新增',edit:'编辑',view:'详情'}[this.mode]||'')},
    image(){return this.preview||(this.form.imageUrl?this.form.imageUrl+'?t='+this.stamp:'')}
  },
  created(){
    if(this.isSite){
      drugOptions().then(items=>{this.drugChoices=items}).catch(()=>{})
      const id=this.scope?null:Number(this.$route.query.drugId)
      if(Number.isSafeInteger(id)&&id>0)this.filters.drugId=id
    }
    if(this.selectedCity||this.scope)this.applied=this.queryFilters()
    this.load()
    if(this.selector)this.optionsFor(this.selector)
    if(this.canManage&&this.isDoctor&&this.$route.query.new)this.show('add')
  },
  activated(){
    if(this._returnDetail){
      const id=this._returnDetail
      this._returnDetail=null
      this.show('view',{id})
    }
  },
  beforeDestroy(){this.seq++;this.receipt=null;this.clear()},
  methods:{
    applyPlace(place){
      if(!place)return
      for(const key of ['name','address','longitude','latitude']){
        if(key==='name'&&!place.name)continue
        this.$set(this.form,key,place[key])
        this.$delete(this.errors,key)
      }
      this.coordsOpen=false
    },
    requiredField(k){return !optional.includes(k)&&!(this.path==='/hospitals'&&k==='address')},
    locate(row){
      if(this.open&&this.mode==='view'){
        this._returnDetail=row.id
        this.open=false
      }
      const site=this.isSite||this.path==='/drugs'||(this.path==='/cities'&&!this.admin)
      const query={mode:site?'site':'hospital'}
      if(this.path==='/drugs')query.drugId=row.id
      else if(this.path==='/cities')query.cityId=row.id
      else {query.cityId=row.cityId;query.id=this.isDoctor?row.hospitalId:row.id}
      this.$router.push({path:'/map',query})
    },
    optionLabel(k,o){
      if(this.isSite||this.path==='/hospitals')return o.name
      const prefix=k==='hospitalId'&&!this.isDoctor?o.cityName+' · ':''
      return prefix+o.name+' #'+o.id
    },
    prerequisite(k){
      if(this.selectedCity&&this.mode==='add'&&k==='cityId')return this.selectedCity.name
      if(this.isDoctor&&k==='hospitalId'&&!this.form.cityId)return '请先选择城市'
      if(this.isDoctor&&k==='departmentId'&&!this.form.hospitalId)return '请先选择医院'
      return ''
    },
    emptyOptions(k){
      if(k==='hospitalId')return '暂无医院，请先在医院管理中添加'
      if(k==='departmentId')return '暂无科室，请在医院管理中进入该院添加'
      return '暂无数据'
    },
    choices(k){
      const all=this.options[k]||[]
      if(this.isDoctor&&k==='hospitalId')return all.filter(o=>o.cityId===this.form.cityId)
      if(this.isDoctor&&k==='departmentId')return all.filter(o=>o.hospitalId===this.form.hospitalId)
      return all
    },
    referenceChanged(k){
      if(k==='cityId'&&(this.isSite||this.path==='/hospitals')){
        this.locating=false
        this.$set(this.form,'longitude',null)
        this.$set(this.form,'latitude',null)
      }
      this.$delete(this.errors,k)
      if(!this.isDoctor)return
      if(k==='cityId'){
        this.$set(this.form,'hospitalId',null)
        this.$delete(this.errors,'hospitalId')
      }
      if(k==='cityId'||k==='hospitalId'){
        this.$set(this.form,'departmentId',null)
        this.$delete(this.errors,'departmentId')
      }
    },
    display(row,k){
      if(this.isDoctor&&k==='hospitalId'&&!row.hospitalId)return '待补充'
      if(k==='isPharmacy')return row[k]?'是':'否'
      if(refs[k])return row[k.replace('Id','Name')]??'未关联'
      return row[k]??'—'
    },
    async optionsFor(k){
      let all=[]
      for(let page=1;;page++){
        const res=await this.$api.get(refs[k],{params:{size:50,page}})
        all.push(...res.items)
        if(all.length>=res.total||!res.items.length)break
      }
      this.$set(this.options,k,all)
    },
    queryFilters(){
      const query=Object.fromEntries(Object.entries(this.filters).filter(([,v])=>v))
      // 选定的城市属于当前目录，重置搜索条件时仍保留。
      if(this.selectedCity)query.cityId=this.selectedCity.id
      return {...query,...this.scope?.filters}
    },
    search(reset=false){
      if(reset)this.filters=empty()
      this.applied=this.queryFilters()
      if(this.isSite&&!this.scope&&String(this.applied.drugId||'')!==String(this.$route.query.drugId||'')){
        this.$router.replace({path:'/sites',query:this.applied.drugId?{drugId:this.applied.drugId}:{}})
      }
      this.load(1)
    },
    async load(page=this.page){
      const seq=++this.seq
      this.loading=true
      this.loadFailed=false
      if(this.isSite)this.summary=null
      try{
        const res=await this.requests.list({...this.listParams,...this.applied,page,size:this.size})
        if(seq!==this.seq)return
        if(!res.items.length&&page>1)return this.load(Math.max(1,Math.ceil(res.total/this.size)))
        this.rows=res.items
        if(this.isSite)this.summary=res.summary
        this.total=res.total
        this.page=page
        this.stamp=Date.now()
      }catch{if(seq===this.seq){this.loadFailed=true;this.rows=[];this.total=0}}
      finally{if(seq===this.seq)this.loading=false}
    },
    fieldError(k,message){
      if(k==='longitude'||k==='latitude')this.coordsOpen=true
      this.$set(this.errors,k,message)
      this.$nextTick(()=>{
        const item=this.$el.querySelector('.el-form-item.is-error, .field-error')
        const input=item?.querySelector('input,textarea')||item?.parentElement.querySelector('.drug-image-controls button')
        input?.focus()
        item?.scrollIntoView({block:'nearest'})
      })
    },
    async recover(e){
      if(e.response?.status===404&&!this._isDestroyed){
        this.open=false
        await this.load()
      }
    },
    resetImage(){
      if(this.preview)URL.revokeObjectURL(this.preview)
      this.preview=''
      this.file=null
      this.$delete(this.errors,'image')
    },
    clear(){
      this.locating=false
      this.resetImage()
      this.errors={}
      this.confirmPassword=''
      this.form={}
      this.legacy=''
    },
    async show(mode,row={}){
      try{
        this.clear()
        this.mode=mode
        this.coordsOpen=false
        const data=row.id?await this.requests.detail(row.id):{...this.applied,...row}
        if(mode==='edit'||mode==='add'){
          const keys=Object.keys(this.fields).filter(k=>refs[k])
          await Promise.all(keys.map(this.optionsFor))
        }
        if(this.isDoctor&&mode==='edit'){
          if(!data.departmentId)this.legacy=data.departmentName
          if(!this.titles.includes(data.title))data.title=null
        }
        this.form={...data}
        this.open=true
      }catch(e){await this.recover(e)}
    },
    selectImage(e){
      const f=e.target.files[0]
      e.target.value=''
      if(!f)return
      if(!/\.(png|jpe?g)$/i.test(f.name)||!f.size||f.size>5242880)return this.fieldError('image','请选择不超过 5 MB 的 JPEG 或 PNG 图片')
      this.resetImage()
      this.file=f
      this.preview=URL.createObjectURL(f)
    },
    async save(){
      if(this.saving||this.locating)return
      const id=this.form.id
      const reset=this.mode==='reset'
      let keys=reset?['newPassword']:Object.keys(this.fields)
      if(!id&&this.path==='/doctors')keys.push('username','initialPassword')
      this.errors={}
      const labels={username:'登录名',initialPassword:'初始密码',newPassword:'新密码'}
      let data={}
      for(const k of keys){
        const value=this.form[k]
        if(this.requiredField(k)&&!String(value??'').trim())return this.fieldError(k,(refs[k]?'请选择':'请填写')+(this.fields[k]||labels[k]))
        data[k]=value??null
      }
      if(this.passwordKey){
        if(!this.confirmPassword)return this.fieldError('confirmPassword','请再次输入密码')
        if(this.confirmPassword!==data[this.passwordKey])return this.fieldError('confirmPassword','两次输入的密码不一致')
      }
      if(this.path==='/drugs'){
        const fd=new FormData()
        Object.entries(data).forEach(([k,v])=>fd.append(k,v??''))
        if(this.file)fd.append('image',this.file)
        data=fd
      }
      this.saving=true
      try{
        const saved=await (reset?this.requests.reset(id,data):this.requests.save(id,data))
        if(this._isDestroyed)return
        // 密码仅取自本次登记输入，不进入路由、Vuex 或持久化存储。
        if(this.isDoctor&&!id&&data.initialPassword){
          this.receipt={name:saved.name,doctorNo:saved.doctorNo,username:saved.username,password:data.initialPassword}
        }
        this.open=false
        this.clear()
        if(!this.receipt)this.$message.success(reset?'密码已重置，旧会话已失效':'保存成功')
        await this.load()
      }catch(e){
        const d=e.response?.data||{}
        const k=[413,415].includes(e.response?.status)?'image':d.field
        if(keys.includes(k)||k==='image'){
          this.fieldError(k,d.message)
          if(refs[k]){
            const form=this.form
            const selected=form[k]
            await this.optionsFor(k)
            if(form===this.form&&form[k]===selected&&!this.choices(k).some(o=>o.id===selected)){
              this.$set(form,k,null)
              this.referenceChanged(k)
              this.$set(this.errors,k,d.message)
            }
          }
        }else if(k)this.$message.error(d.message)
        else await this.recover(e)
      }finally{this.saving=false}
    },
    async remove(row){
      try{
        const target=this.isSite?row.name+'（'+row.cityName+' '+row.address+'）':row.name+'（ID '+row.id+'）'
        await this.$confirm('确认删除'+target+'吗？','删除确认',{confirmButtonText:'确认删除',cancelButtonText:'取消',type:'warning'})
        await this.requests.remove(row.id)
        this.$message.success('删除成功')
        this.load()
      }catch(e){await this.recover(e)}
    }
  }
}
</script>
