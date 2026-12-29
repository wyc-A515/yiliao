<template>
  <div ref="chart" style="height:240px;width:100%;min-width:0" role="img" :aria-label="summary"></div>
</template>
<script>
import {init,use} from 'echarts/core'
import {BarChart} from 'echarts/charts'
import {GridComponent,TooltipComponent} from 'echarts/components'
import {SVGRenderer} from 'echarts/renderers'
use([BarChart,GridComponent,TooltipComponent,SVGRenderer])
export default {
  props:{rows:{type:Array,required:true}},
  computed:{summary(){return this.rows.map(r=>r.name+' '+r.total+'人').join('，')||'暂无医师'}},
  mounted(){
    this.chart=init(this.$refs.chart,null,{renderer:'svg'})
    this.draw()
    this.observer=new ResizeObserver(()=>this.chart.resize())
    this.observer.observe(this.$refs.chart)
  },
  beforeDestroy(){this.observer.disconnect();this.chart.dispose()},
  watch:{rows:'draw'},
  methods:{
    draw(){
      this.chart.setOption({
        grid:{left:8,right:12,top:24,bottom:4,containLabel:true},
        tooltip:{trigger:'axis',renderMode:'richText'},
        xAxis:{type:'category',data:this.rows.map(r=>r.name),axisLabel:{interval:0,rotate:32,width:90,overflow:'truncate'}},
        yAxis:{type:'value',minInterval:1},
        series:[{type:'bar',barMaxWidth:36,itemStyle:{color:'#1769aa',borderRadius:[4,4,0,0]},label:{show:true,position:'top'},data:this.rows.map(r=>r.total)}]
      })
    }
  }
}
</script>
