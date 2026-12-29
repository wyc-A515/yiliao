<template>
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
</template>
<script>
import {loadMap,navigation,point} from './SiteMap.js'
export default {
  name:'MedicalMap',
  props:{rows:Array,city:String,hospital:Boolean,editable:Boolean},
  data(){return {area:this.city||'沈阳市',keyword:'医院',ready:false,busy:false,items:[],active:-1,
    external:!this.rows,message:'',error:'',seq:0}},
  computed:{
    local(){return Array.isArray(this.rows)},
    fallback(){return 'https://uri.amap.com/search?keyword='+encodeURIComponent(this.keyword.trim())+'&city='+encodeURIComponent(this.area.trim())}
  },
  watch:{rows:'displayLocal'},
  mounted(){this.init()},
  beforeDestroy(){this.reset();this._view?.destroy()},
  methods:{
    navigation,
    async init(){
      this.error=''
      if(this.local)this.displayLocal()
      try{
        const A=await loadMap(this.features.mapKey)
        if(this._isDestroyed)return
        this._view=new A.Map(this.$refs.canvas,{center:[123.4315,41.8057],zoom:12,viewMode:'2D'})
        this._view.on('click',e=>{
          if(!this.editable||this.area.trim()!==this.city)return
          this.add({longitude:+e.lnglat.getLng().toFixed(7),latitude:+e.lnglat.getLat().toFixed(7)})
        })
        this.ready=true
        if(this.local)this.displayLocal()
        else this.find()
      }catch{
        if(!this._isDestroyed)this.error='高德地图未能加载，请检查网络和地图配置。'
      }
    },
    add(row){
      this.$emit('add',{longitude:row.longitude,latitude:row.latitude,name:row.name||'',address:row.address||''})
    },
    reset(){
      this.seq++
      clearTimeout(this._timeout)
      this.busy=false
      this.active=-1
      this.message=''
      this._view?.clearMap()
    },
    displayLocal(){
      this.reset()
      this.external=false
      this.area=this.city
      this.keyword=''
      this.items=this.rows||[]
      if(!this.items.length)this.message='当前页没有记录'
      else if(this.items.some(r=>!point(r)))this.message='没有坐标的记录可按名称在高德查找。演示城市请改为真实城市。'
      this.paint()
    },
    quick(word){this.keyword=word;this.find()},
    lookup(row){this.keyword=row.name;this.find()},
    find(){
      if(!this.ready){
        if(this.error&&this.area.trim()&&this.keyword.trim())window.open(this.fallback,'_blank','noopener,noreferrer')
        return
      }
      const area=this.area.trim(),query=this.keyword.trim()
      if(!area||!query)return this.$message.warning('请填写城市和地点名称')
      if(['甲市','乙市','丙市'].includes(area))return this.$message.warning('演示城市没有真实地理位置，请改填实际城市')
      this.reset()
      const seq=this.seq
      this.external=true
      this.items=[]
      this.busy=true
      const fail=(reason)=>{
        if(seq!==this.seq)return
        this.reset()
        const detail=typeof reason==='string'?reason:reason?.info
        this.message='地点查询失败。'+(/^[A-Z_0-9 ]{2,64}$/.test(detail||'')?detail:'请检查网络和高德配置，或稍后重试。')
      }
      this._timeout=setTimeout(fail,12000)
      try{
        window.AMap.plugin('AMap.PlaceSearch',()=>{
          if(seq!==this.seq)return
          try{
            const service=new window.AMap.PlaceSearch({city:area,citylimit:true,pageSize:20,pageIndex:1,extensions:'base'})
            service.search(query,(status,res)=>{
              if(seq!==this.seq)return
              clearTimeout(this._timeout)
              this.busy=false
              if(status!=='complete'&&status!=='no_data')return fail(res)
              this.items=(res?.poiList?.pois||[]).filter(r=>r.location).map(r=>({
                name:r.name,address:[r.cityname,r.adname,r.address].filter(Boolean).join(' '),
                tel:typeof r.tel==='string'?r.tel:'',longitude:r.location.getLng?.()??r.location.lng,latitude:r.location.getLat?.()??r.location.lat
              })).filter(point)
              this.message=this.items.length?'点击标记或名称查看位置':'未找到地点，请换个关键词'
              this.paint()
            })
          }catch{fail()}
        })
      }catch{fail()}
    },
    paint(){
      const map=this._view
      if(!map)return
      map.clearMap()
      const markers=[]
      this.items.forEach((r,i)=>{
        const position=point(r)
        if(!position)return
        const marker=new window.AMap.Marker({position,bubble:false,label:{content:String(i+1),direction:'top'}})
        marker.on('click',()=>this.focus(i))
        markers.push(marker)
      })
      if(markers.length){
        map.add(markers)
        map.setFitView(markers,false,[65,45,45,45],16)
      }else if(this.city&&!['甲市','乙市','丙市'].includes(this.city))map.setCity(this.city)
    },
    focus(i){
      const row=this.items[i],pos=point(row)
      if(!pos)return this.lookup(row)
      this.active=i
      this._view?.setZoomAndCenter(16,pos)
      this.$nextTick(()=>this.$el.querySelector('.chosen')?.scrollIntoView({block:'nearest'}))
    }
  }
}
</script>
