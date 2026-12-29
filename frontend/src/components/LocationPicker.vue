<template>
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
</template>
<script>
import {loadMap,point,demoCity} from '../views/SiteMap.js'
export default {
  props:{city:String,initial:Object,hospital:Boolean},
  data(){return {query:this.initial.name||'',results:[],selected:null,ready:false,status:'',error:'',seq:0}},
  async mounted(){
    if(demoCity(this.city)){this.error='示例城市没有真实位置，请先在医疗地图替换示例地点。';return}
    if(!this.features.mapKey){this.error='尚未配置高德地图，可手动填写。';return}
    try{
      const A=await loadMap(this.features.mapKey)
      if(this._isDestroyed)return
      const center=point(this.initial)
      this._map=new A.Map(this.$refs.canvas,{zoom:center?16:12,viewMode:'2D',...(center?{center}:{})})
      this._map.on('click',e=>this.pick(e.lnglat))
      this.ready=true
      if(center)this.choose({name:this.initial.name,address:this.initial.address,longitude:center[0],latitude:center[1]},false)
      else this._map.setCity(this.city)
    }catch{this.error='地图加载失败，请检查网络或手动填写。'}
  },
  beforeDestroy(){this.cancel();this._map?.destroy()},
  methods:{
    clearSearch(){
      this.cancel()
      this.results=[]
      this._map?.clearMap()
      const center=point(this.initial)
      if(this._map&&center)this.choose({name:this.initial.name,address:this.initial.address,longitude:center[0],latitude:center[1]},false)
      else this.selected=null
    },
    showResults(){
      this.selected=null
      this._map.clearMap()
      const markers=this.results.map((row,i)=>this.mark(row,String(i+1)))
      this._map.add(markers)
      this._map.setFitView(markers,false,[46,40,40,40],16)
    },
    cancel(){
      this.$emit('pending',false)
      clearTimeout(this._timer)
      this.seq++
      this.status=''
    },
    begin(message){
      this.cancel()
      this.selected=null
      this.$emit('pending',true)
      this.status=message
      return this.seq
    },
    mark(row,label){
      const marker=new window.AMap.Marker({position:point(row),bubble:false,label:{content:label,direction:'top'}})
      marker.on('click',()=>this.choose(row))
      return marker
    },
    choose(row,apply=true){
      this.cancel()
      this.selected=row
      this._map.clearMap()
      this._map.add([this.mark(row,'已选')])
      this._map.setZoomAndCenter(16,point(row))
      if(apply)this.$emit('select',row)
    },
    pick(pos){
      const row={longitude:+pos.getLng().toFixed(7),latitude:+pos.getLat().toFixed(7),address:''}
      const seq=this.begin('正在获取详细地址…')
      this.results=[]
      this._map.clearMap()
      this._map.add([new window.AMap.Marker({position:point(row),bubble:false})])
      const finish=place=>{
        if(seq!==this.seq)return
        const city=place?.addressComponent?.city||place?.addressComponent?.province
        if(typeof city==='string'&&city&&city!==this.city){
          this.cancel()
          this._map.clearMap()
          this.status='所选位置不在'+this.city+'，请重新选点。'
          return
        }
        row.address=place?.formattedAddress||''
        this.choose(row)
      }
      this._timer=setTimeout(()=>finish(),8000)
      window.AMap.plugin('AMap.Geocoder',()=>{
        if(seq!==this.seq)return
        if(!window.AMap.Geocoder)return finish()
        new window.AMap.Geocoder({city:this.city}).getAddress(point(row),(status,res)=>finish(status==='complete'?res?.regeocode:null))
      })
    },
    search(){
      const query=this.query.trim()
      if(!this.ready||!query)return this.$message.warning('请输入地点名称或地址')
      const seq=this.begin('正在查找地点…')
      this.results=[]
      this._map.clearMap()
      const fail=msg=>{if(seq===this.seq){this.cancel();this.status=msg}}
      this._timer=setTimeout(()=>fail('查询超时，请重试或直接在地图上选点。'),12000)
      window.AMap.plugin('AMap.PlaceSearch',()=>{
        if(seq!==this.seq)return
        new window.AMap.PlaceSearch({city:this.city,citylimit:true,pageSize:15,pageIndex:1}).search(query,(status,res)=>{
          if(seq!==this.seq)return
          if(status!=='complete'&&status!=='no_data')return fail('地点搜索失败，请重试。')
          this.results=(res?.poiList?.pois||[]).filter(p=>p.location&&(!p.cityname||p.cityname===this.city)).map(p=>({
            name:p.name,address:[p.adname,p.address].filter(Boolean).join(' '),
            longitude:+Number(p.location.lng??p.location.getLng?.()).toFixed(7),
            latitude:+Number(p.location.lat??p.location.getLat?.()).toFixed(7)
          })).filter(point)
          if(!this.results.length)return fail('当前城市未找到地点，请换个关键词。')
          this.cancel()
          this.status='点击列表或地图上的编号选择地点。'
          this.showResults()
        })
      })
    }
  }
}
</script>