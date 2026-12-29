let d;function f(e){var t;return(t=window.AMap)!=null&&t.Map?Promise.resolve(window.AMap):(d||(d=new Promise((a,n)=>{window._AMapSecurityConfig={serviceHost:location.origin+"/api/_AMapService"};const i=document.createElement("script"),s=()=>{clearTimeout(r),i.remove(),d=null,n(new Error("地图加载失败"))},r=setTimeout(s,12e3);i.src="https://webapi.amap.com/maps?v=2.0&plugin=AMap.PlaceSearch&key="+encodeURIComponent(e),i.onload=()=>{var l;if(!((l=window.AMap)!=null&&l.Map))return s();clearTimeout(r),a(window.AMap)},i.onerror=s,document.head.appendChild(i)})),d)}function c(e){if(e.longitude==null||e.latitude==null||e.longitude===""||e.latitude==="")return null;const t=Number(e.longitude),a=Number(e.latitude);return Math.abs(t)<=180&&Math.abs(a)<=90?[t,a]:null}function y(e){const t=c(e);return t?"https://uri.amap.com/navigation?to="+t.join(",")+","+encodeURIComponent(e.name)+"&mode=car&coordinate=gaode&callnative=1":""}const v={name:"MedicalMap",props:{rows:Array,city:String,hospital:Boolean,editable:Boolean},data(){return{area:this.city||"沈阳市",keyword:"医院",ready:!1,busy:!1,items:[],active:-1,external:!this.rows,message:"",error:"",seq:0}},computed:{local(){return Array.isArray(this.rows)},fallback(){return"https://uri.amap.com/search?keyword="+encodeURIComponent(this.keyword.trim())+"&city="+encodeURIComponent(this.area.trim())}},watch:{rows:"displayLocal"},mounted(){this.init()},beforeDestroy(){var e;this.reset(),(e=this._view)==null||e.destroy()},methods:{navigation:y,async init(){this.error="",this.local&&this.displayLocal();try{const e=await f(this.features.mapKey);if(this._isDestroyed)return;this._view=new e.Map(this.$refs.canvas,{center:[123.4315,41.8057],zoom:12,viewMode:"2D"}),this._view.on("click",t=>{!this.editable||this.area.trim()!==this.city||this.add({longitude:+t.lnglat.getLng().toFixed(7),latitude:+t.lnglat.getLat().toFixed(7)})}),this.ready=!0,this.local?this.displayLocal():this.find()}catch{this._isDestroyed||(this.error="高德地图未能加载，请检查网络和地图配置。")}},add(e){this.$emit("add",{longitude:e.longitude,latitude:e.latitude,name:e.name||"",address:e.address||""})},reset(){var e;this.seq++,clearTimeout(this._timeout),this.busy=!1,this.active=-1,this.message="",(e=this._view)==null||e.clearMap()},displayLocal(){this.reset(),this.external=!1,this.area=this.city,this.keyword="",this.items=this.rows||[],this.items.length?this.items.some(e=>!c(e))&&(this.message="没有坐标的记录可按名称在高德查找。演示城市请改为真实城市。"):this.message="当前页没有记录",this.paint()},quick(e){this.keyword=e,this.find()},lookup(e){this.keyword=e.name,this.find()},find(){if(!this.ready){this.error&&this.area.trim()&&this.keyword.trim()&&window.open(this.fallback,"_blank","noopener,noreferrer");return}const e=this.area.trim(),t=this.keyword.trim();if(!e||!t)return this.$message.warning("请填写城市和地点名称");if(["甲市","乙市","丙市"].includes(e))return this.$message.warning("演示城市没有真实地理位置，请改填实际城市");this.reset();const a=this.seq;this.external=!0,this.items=[],this.busy=!0;const n=i=>{if(a!==this.seq)return;this.reset();const s=typeof i=="string"?i:i==null?void 0:i.info;this.message="地点查询失败。"+(/^[A-Z_0-9 ]{2,64}$/.test(s||"")?s:"请检查网络和高德配置，或稍后重试。")};this._timeout=setTimeout(n,12e3);try{window.AMap.plugin("AMap.PlaceSearch",()=>{if(a===this.seq)try{new window.AMap.PlaceSearch({city:e,citylimit:!0,pageSize:20,pageIndex:1,extensions:"base"}).search(t,(s,r)=>{var l;if(a===this.seq){if(clearTimeout(this._timeout),this.busy=!1,s!=="complete"&&s!=="no_data")return n(r);this.items=(((l=r==null?void 0:r.poiList)==null?void 0:l.pois)||[]).filter(o=>o.location).map(o=>{var h,u,m,p;return{name:o.name,address:[o.cityname,o.adname,o.address].filter(Boolean).join(" "),tel:typeof o.tel=="string"?o.tel:"",longitude:((u=(h=o.location).getLng)==null?void 0:u.call(h))??o.location.lng,latitude:((p=(m=o.location).getLat)==null?void 0:p.call(m))??o.location.lat}}).filter(c),this.message=this.items.length?"点击标记或名称查看位置":"未找到地点，请换个关键词",this.paint()}})}catch{n()}})}catch{n()}},paint(){const e=this._view;if(!e)return;e.clearMap();const t=[];this.items.forEach((a,n)=>{const i=c(a);if(!i)return;const s=new window.AMap.Marker({position:i,bubble:!1,label:{content:String(n+1),direction:"top"}});s.on("click",()=>this.focus(n)),t.push(s)}),t.length?(e.add(t),e.setFitView(t,!1,[65,45,45,45],16)):this.city&&!["甲市","乙市","丙市"].includes(this.city)&&e.setCity(this.city)},focus(e){var n;const t=this.items[e],a=c(t);if(!a)return this.lookup(t);this.active=e,(n=this._view)==null||n.setZoomAndCenter(16,a),this.$nextTick(()=>{var i;return(i=this.$el.querySelector(".chosen"))==null?void 0:i.scrollIntoView({block:"nearest"})})}}};v.template=`
<div class="med-map" :class="{'panel':!local}">
  <h2 v-if="!local">医疗地图</h2>
  <form class="med-search" @submit.prevent="find">
    <el-input aria-label="城市" placeholder="城市" v-model="area" maxlength="30"/>
    <el-input aria-label="地点名称" placeholder="搜索医院、药店或地址" v-model="keyword" clearable maxlength="80"/>
    <el-button native-type="submit" type="primary" icon="el-icon-search" :disabled="!ready&&!error">搜索高德</el-button>
    <el-button @click="quick('医院')" :disabled="!ready">医院</el-button>
    <el-button @click="quick('药店')" :disabled="!ready">药店</el-button>
    <el-button v-if="local" @click="displayLocal">本页{{hospital?'医院':'网点'}}</el-button>
  </form>
  <div v-if="error" class="map-warning" role="alert">{{error}}
    <el-button type="text" @click="init">重新加载</el-button>
    <a v-if="area.trim()&&keyword.trim()" :href="fallback" target="_blank" rel="noopener noreferrer">在高德地图中搜索</a>
  </div>
  <div class="med-body">
    <div class="med-results" v-loading="busy">
      <div class="med-caption">{{external?'高德搜索结果':hospital?'本页医院':'本页销售网点'}} · {{items.length}}</div>
      <p v-if="message" role="status">{{message}}</p>
      <article v-for="(row,i) in items" :key="i" :class="{chosen:i===active}">
        <button class="med-select" @click="focus(i)">
          <strong>{{i+1}}. {{row.name}}</strong>
          <span>{{row.address||row.cityName||city}}</span>
          <span v-if="row.tel">电话 {{row.tel}}</span>
          <span v-if="row.quantity!=null">库存 {{row.quantity}} 件</span>
        </button>
        <div class="med-actions">
          <a v-if="navigation(row)" :href="navigation(row)" target="_blank" rel="noopener noreferrer">路线规划</a>
          <el-button v-else type="text" :disabled="!ready" @click="lookup(row)">在高德查找</el-button>
          <el-button v-if="!external" type="text" @click="$emit('enter',row)">{{hospital?'查看科室':'药品清单'}}</el-button>
          <el-button v-if="!external&&editable" type="text" @click="$emit('edit',row)">编辑</el-button>
          <el-button v-if="external&&editable&&area.trim()===city" type="text" @click="add(row)">新增为网点</el-button>
        </div>
      </article>
    </div>
    <div class="med-canvas" ref="canvas" v-loading="!ready&&!error"></div>
  </div>
  <p class="med-help">高德结果仅供查找，请核对城市和详细地址。{{editable?'点击地图空白位置可选点新增网点。':''}}</p>
</div>
`;export{v as default};
