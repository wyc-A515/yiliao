<template>
  <div class="med-map">
    <div v-if="error" class="map-warning" role="alert">{{error}}
      <el-button v-if="features.mapKey" type="text" @click="init">重新加载</el-button>
    </div>
    <div v-show="!error||local" class="med-body" :class="{offline:error}">
      <div class="med-results" v-loading="busy">
        <div class="med-caption">
          <span>{{external?'高德搜索结果':hospital?'医院':'销售网点'}} · {{items.length}}</span>
          <el-button v-if="local&&external" type="text" @click="displayLocal" icon="el-icon-back">返回列表</el-button>
          <el-button v-else-if="origin" type="text" @click="searchPlace(city,initialKeyword)" icon="el-icon-back">返回搜索</el-button>
        </div>
        <p v-if="origin">距「{{origin.name}}」3 公里内的药店</p>
        <p v-if="message" role="status">{{message}}
          <a v-if="failed&&!origin" :href="fallback" target="_blank" rel="noopener noreferrer">在高德地图中搜索</a>
        </p>
        <article v-for="(row,i) in items" :key="i" :class="{chosen:i===active}">
          <button class="med-select" @click="focus(i)">
            <strong>{{i+1}}. {{row.name}}</strong>
            <span>{{[row.cityName,row.address].filter(Boolean).join(' · ')||city}}</span>
            <span v-if="!external&&hospital">{{row.departmentCount}} 个科室 · {{row.doctorCount}} 位医师</span>
            <span v-if="row.tel">电话 {{row.tel}}</span>
            <span v-if="row.quantity!=null">{{row.quantity>0?'库存 '+row.quantity+' 件':'缺货'}}</span>
          </button>
          <div class="med-actions">
            <el-button v-if="ready&&!origin&&navigation(row)" type="text" @click="find(row)">附近药店</el-button>
            <a v-if="navigation(row)" :href="navigation(row)" target="_blank" rel="noopener noreferrer">路线规划</a>
            <el-button v-else type="text" :disabled="!ready&&!error" @click="lookup(row)">在高德查找</el-button>
            <el-button v-if="!external" type="text" @click="$emit('enter',row)">{{hospital?'查看科室':'药品清单'}}</el-button>
            <el-button v-if="!external&&editable" type="text" @click="$emit('edit',row)">编辑</el-button>
            <el-button v-if="external&&editable&&!origin&&searchedCity===city&&area.trim()===city" type="text" @click="add(row)">新增为{{hospital?'医院':'网点'}}</el-button>
          </div>
        </article>
      </div>
      <div v-show="!error" class="med-canvas" ref="canvas" v-loading="!ready&&!error"></div>
    </div>
  </div>
</template>
<script>
import {loadMap,navigation,point} from './SiteMap.js'
export default {
  name:'MedicalMap',
  props:{initialKeyword:String,rows:Array,city:String,hospital:Boolean,editable:Boolean,directory:Boolean},
  data(){return {area:this.city||'沈阳市',keyword:this.initialKeyword||'医院',ready:false,busy:false,items:[],active:-1,
    origin:null,failed:false,searchedCity:'',external:!this.rows,message:'',error:'',seq:0}},
  computed:{
    local(){return Array.isArray(this.rows)},
    fallback(){return 'https://uri.amap.com/search?keyword='+encodeURIComponent(this.keyword.trim())+'&city='+encodeURIComponent(this.area.trim())}
  },
  watch:{rows:'displayLocal'},
  mounted(){this._pickId=0;this.init()},
  beforeDestroy(){this.reset();this._view?.destroy()},
  methods:{
    navigation,
    async init(){
      this.error=''
      if(this.local)this.displayLocal()
      if(!this.features.mapKey){
        this.error='站内地图尚未配置。'
        return
      }
      await this.$nextTick()
      if(this._isDestroyed)return
      try{
        const A=await loadMap(this.features.mapKey)
        if(this._isDestroyed)return
        this._view=new A.Map(this.$refs.canvas,{center:[123.4315,41.8057],zoom:12,viewMode:'2D'})
        this._view.on('click',e=>{
          if(!this.editable||this.hospital||this.area.trim()!==this.city)return
          const pos={longitude:+e.lnglat.getLng().toFixed(7),latitude:+e.lnglat.getLat().toFixed(7)}
          const seq=++this._pickId
          let done=false
          const finish=address=>{
            if(done||seq!==this._pickId||this._isDestroyed)return
            done=true
            this.add({...pos,address})
          }
          setTimeout(()=>finish(''),4000)
          A.plugin('AMap.Geocoder',()=>{
            if(!A.Geocoder)return finish('')
            new A.Geocoder({city:this.city}).getAddress([pos.longitude,pos.latitude],(status,result)=>{
              const place=result?.regeocode
              const city=place?.addressComponent?.city
              if(status==='complete'&&typeof city==='string'&&city&&city!==this.city){
                done=true
                if(seq===this._pickId&&!this._isDestroyed)this.$message.warning('请在当前城市内选点')
                return
              }
              finish(status==='complete'?place?.formattedAddress||'':'')
            })
          })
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
      this._pickId++
      this.seq++
      this.origin=null
      this.failed=false
      clearTimeout(this._timeout)
      this.busy=false
      this.active=-1
      this.message=''
      this._view?.clearMap()
    },
    displayLocal(){
      this.reset()
      this.external=false
      this.area=this.city||this.rows?.[0]?.cityName||'沈阳市'
      this.keyword=''
      this.items=this.rows||[]
      if(!this.items.length)this.message=this.directory?'没有符合条件的地点，可更换城市或调整库存筛选':'当前页没有记录'
      else if(this.items.some(r=>!point(r)))this.message='未标注位置的记录可按名称查找。'
      this.paint()
    },
    searchPlace(area,word){this.area=area;this.keyword=word;this.find()},
    lookup(row){if(row.cityName)this.area=row.cityName;this.keyword=row.name;this.find()},
    find(origin=null){
      const center=origin&&point(origin)
      const area=center?(this.external?this.searchedCity:origin.cityName||this.city):this.area.trim()
      const query=center?'药店':this.keyword.trim()
      if(!area||!query)return this.$message.warning('请填写城市和地点名称')
      if(['甲市','乙市','丙市'].includes(area))return this.$message.warning('演示城市没有真实地理位置，请改填实际城市')
      if(!this.ready){
        if(this.error)window.open(this.fallback,'_blank','noopener,noreferrer')
        return
      }
      this.reset()
      this.origin=origin
      this.searchedCity=area
      this.area=area
      this.keyword=query
      const seq=this.seq
      this.external=true
      this.items=[]
      this.busy=true
      const fail=(reason)=>{
        if(seq!==this.seq)return
        this.reset()
        this.failed=true
        this.origin=origin
        const detail=typeof reason==='string'?reason:reason?.info
        this.message='地点查询失败。'+(/^[A-Z_0-9 ]{2,64}$/.test(detail||'')?detail:'请检查网络和高德配置，或稍后重试。')
      }
      this._timeout=setTimeout(fail,12000)
      try{
        window.AMap.plugin('AMap.PlaceSearch',()=>{
          if(seq!==this.seq)return
          try{
            const service=new window.AMap.PlaceSearch({city:area,citylimit:true,pageSize:20,pageIndex:1,extensions:'base'})
            const receive=(status,res)=>{
              if(seq!==this.seq)return
              clearTimeout(this._timeout)
              this.busy=false
              if(status!=='complete'&&status!=='no_data')return fail(res)
              this.items=(res?.poiList?.pois||[]).filter(r=>r.location).map(r=>({
                name:r.name,address:[r.cityname,r.adname,r.address].filter(Boolean).join(' '),
                tel:typeof r.tel==='string'?r.tel:'',longitude:r.location.getLng?.()??r.location.lng,latitude:r.location.getLat?.()??r.location.lat
              })).filter(point)
              this.message=this.items.length?'':'未找到地点，请换个关键词'
              this.paint()
            }
            if(center)service.searchNearBy(query,center,3000,receive)
            else service.search(query,receive)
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
      if(this.origin){
        markers.push(new window.AMap.Marker({position:point(this.origin),bubble:false,label:{content:'中心',direction:'top'}}))
      }
      if(markers.length){
        map.add(markers)
        map.setFitView(markers,false,[65,45,45,45],16)
      }else if(this.city&&!['甲市','乙市','丙市'].includes(this.city))map.setCity(this.city)
    },
    focus(i){
      const row=this.items[i],pos=point(row)
      if(!pos||this.error)return this.lookup(row)
      this.active=i
      this._view?.setZoomAndCenter(16,pos)
      this.$nextTick(()=>this.$el.querySelector('.chosen')?.scrollIntoView({block:'nearest'}))
    }
  }
}
</script>
