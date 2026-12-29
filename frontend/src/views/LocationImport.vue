<template>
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
</template>
<script>
import {loadMap} from './SiteMap.js'
const plans=[
  ['沈阳市','2101',123.43,41.81,['甲市仁和医院','甲市松林医院']],
  ['大连市','2102',121.62,38.92,['乙市滨江医院','乙市明德医院']],
  ['鞍山市','2103',122.99,41.11,['丙市云山医院','丙市康宁医院']]
]
function candidates(A,city,code,x,y,hospital){
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error(city+'查询超时')),15000)
    A.plugin('AMap.PlaceSearch',()=>{
      const search=new A.PlaceSearch({city,citylimit:true,pageSize:30,pageIndex:1,extensions:'base'})
      search.search(hospital?'综合医院':'大药房',(status,result)=>{
        clearTimeout(timer)
        if(status!=='complete')return reject(Error(city+'高德查询失败'))
        const list=[],seen=new Set()
        for(const p of result.poiList.pois){
          const longitude=+Number(p.location?.lng??p.location?.getLng?.()).toFixed(7)
          const latitude=+Number(p.location?.lat??p.location?.getLat?.()).toFixed(7)
          if(!(Math.abs(longitude-x)<0.65&&Math.abs(latitude-y)<0.55))continue
          if(p.adcode&&!String(p.adcode).startsWith(code))continue
          if(!p.name||seen.has(p.name)||!p.address||typeof p.address!=='string')continue
          if(!p.name.match(hospital?/医院/:/药房|药店|药局|大药堂|医药连锁/)||/停车|门诊部|出入口|[东西南北正]门|住院部|急诊|楼$/.test(p.name))continue
          seen.add(p.name)
          list.push({city,kind:hospital?'hospital':'site',name:p.name,address:[p.adname,p.address].filter(Boolean).join(' '),longitude,latitude})
        }
        resolve(list)
      })
    })
  })
}
export default {
  data:()=>({groups:[],status:'',failed:false,saving:false}),
  computed:{
    selected(){return this.groups.flatMap(g=>g.chosen.map(i=>g.options[i]))},
    valid(){return this.selected.length===15&&this.selected.every(Boolean)&&new Set(this.selected.map(r=>r.longitude+','+r.latitude)).size===15}
  },
  created(){this.preview()},
  methods:{
    async preview(){
      this.groups=[];this.failed=false;this.status='正在连接高德地图…'
      try{
        const A=await loadMap(this.features.mapKey)
        for(const [city,code,x,y,names] of plans){
          for(const hospital of [true,false]){
            if(this._isDestroyed)return
            this.status='正在查找'+city+(hospital?'医院':'药店')+'…'
            const labels=hospital?names:['惠民药店','康宁药店','仁和药店']
            const options=await candidates(A,city,code,x,y,hospital)
            if(options.length<labels.length)throw Error(city+'可用地点不足')
            this.groups.push({city,kind:hospital?'hospital':'site',labels,options,chosen:labels.map((_,i)=>i)})
            await new Promise(resolve=>setTimeout(resolve,400))
          }
        }
        this.status='已找到 6 家医院和 9 家药店。请为每个位置选择不同的地点。'
      }catch(e){this.failed=true;this.status=e.message+'，数据库未修改。'}
    },
    async save(){
      if(!this.valid||this.saving)return
      this.saving=true
      try{
        await this.$api.post('/hospitals/demo-locations',this.selected)
        this.$message.success('已更新 3 座城市、6 家医院和 9 家药店')
        this.$emit('done')
      }catch{this.status='请检查提示，刷新页面核对当前资料。'}
      finally{this.saving=false}
    }
  }
}
</script>