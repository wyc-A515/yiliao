<template>
  <div class="directory inventory">
    <div class="dir-path">
      <button @click="$emit('exit')" :disabled="busy"><i class="el-icon-arrow-left"></i> {{backLabel}}</button>
      <i class="el-icon-arrow-right"></i>
      <h2>{{current.name}}</h2>
      <el-button type="text" @click="$router.push({path:'/map',query:{mode:'site',cityId:current.cityId,id:current.id}})">药店导航</el-button>
      <span><i class="el-icon-location-outline"></i> {{current.cityName}} · {{current.address}}</span>
    </div>
    <section v-loading="loading" class="panel">
      <div class="stock-head">
        <h3>本店药品</h3>
        <span v-if="!failed">共 <b>{{rows.length}}</b> 种　库存 <b>{{total}}</b> 件</span>
        <el-button v-if="admin" type="primary" icon="el-icon-plus" :disabled="busy||failed||loading" @click="add">添加药品</el-button>
      </div>
      <div class="filters">
        <el-input v-model="keyword" clearable prefix-icon="el-icon-search" placeholder="搜索药品名称或公司"></el-input>
        <el-checkbox v-model="onlyEmpty">只看缺货（{{missing}}）</el-checkbox>
        <div class="space"></div>
        <el-button icon="el-icon-refresh" :disabled="busy||loading" @click="load">刷新</el-button>
      </div>
      <el-table :data="visible" row-key="id" :empty-text="emptyText">
        <el-table-column prop="name" label="药品名称" min-width="120" show-overflow-tooltip></el-table-column>
        <el-table-column prop="spec" label="规格" min-width="116" show-overflow-tooltip></el-table-column>
        <el-table-column prop="companyName" label="医药公司" min-width="154" show-overflow-tooltip></el-table-column>
        <el-table-column label="库存数量（件）" :width="admin?186:144" align="center">
          <template slot-scope="s">
            <div class="stock-count">
              <button v-if="admin" :disabled="busy||!s.row.quantity" :aria-label="s.row.name+'减少一件'" @click="change(s.row,s.row.quantity-1)">−</button>
              <strong :class="{'stock-empty':!s.row.quantity}">{{s.row.quantity||'0 · 缺货'}}</strong>
              <button v-if="admin" :disabled="busy||s.row.quantity>=max" :aria-label="s.row.name+'增加一件'" @click="change(s.row,s.row.quantity+1)">+</button>
            </div>
          </template>
        </el-table-column>
        <el-table-column v-if="admin" label="操作" width="150" align="right">
          <template slot-scope="s">
            <el-button type="text" :disabled="busy" @click="edit(s.row)">调整数量</el-button>
            <el-button type="text" class="danger" :disabled="busy" @click="remove(s.row)">移除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </section>
    <el-dialog :title="editing?'调整数量':'添加药品'" :visible.sync="open" width="440px" :close-on-click-modal="false" :show-close="!busy" :close-on-press-escape="!busy">
      <p class="stock-location">{{current.cityName}} · {{current.name}} · {{current.address}}</p>
      <el-form label-position="top" @submit.native.prevent="save">
        <p v-if="editing">{{editing.name}}　{{editing.spec}}　当前 {{editing.quantity}} 件</p>
        <el-form-item v-else label="选择药品" required>
          <el-select v-model="selected" filterable placeholder="输入药品名称搜索" no-data-text="暂无可添加药品">
            <el-option v-for="d in choices" :key="d.id" :label="d.name+' · '+d.spec+' · '+d.companyName" :value="d.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="editing?'调整后数量（件）':'初始数量（件）'" required>
          <el-input v-model="amount" inputmode="numeric" placeholder="请输入非负整数"></el-input>
        </el-form-item>
        <span v-if="amount!==''&&!valid" class="field-error">请输入 0 至 2147483647 之间的整数</span>
        <span v-else-if="valid&&Number(amount)===0">数量为 0 时保留药品，标记为缺货。</span>
      </el-form>
      <div slot="footer">
        <el-button :disabled="busy" @click="open=false">取消</el-button>
        <el-button type="primary" :loading="busy" :disabled="!canSave" @click="save">保存</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import {inventory,drugOptions} from '../../api/site'
export default {
  name:'SiteInventory',
  props:{site:{type:Object,required:true},backLabel:{type:String,default:'返回销售地点'}},
  data(){return {
    current:this.site, api:inventory(this.site.id),rows:[],keyword:'',onlyEmpty:false,
    busy:false,loading:false,failed:false,open:false,editing:null,choices:[],selected:null,amount:'',max:2147483647
  }},
  computed:{
    total(){return this.rows.reduce((n,r)=>n+r.quantity,0)},
    missing(){return this.rows.filter(r=>!r.quantity).length},
    visible(){
      const q=this.keyword.trim().toLowerCase()
      return this.rows.filter(r=>(!this.onlyEmpty||!r.quantity)&&[r.name,r.companyName].some(v=>v.toLowerCase().includes(q)))
    },
    emptyText(){
      if(this.loading)return '正在加载药品…'
      if(this.failed)return '加载失败，请点击刷新'
      if(!this.rows.length)return '本店暂未添加药品'
      return this.onlyEmpty&&!this.missing?'全部药品都有库存':'没有符合条件的药品'
    },
    valid(){return /^\d+$/.test(this.amount)&&Number(this.amount)<=this.max},
    canSave(){return this.valid&&(this.editing?Number(this.amount)!==this.editing.quantity:!!this.selected)}
  },
  created(){this.load()},
  methods:{
    async load(){
      this.loading=true
      try{
        const data=await this.api.list()
        this.current=data.site
        this.rows=data.items
        this.failed=false
      }catch(e){
        this.failed=true
        this.rows=[]
        if(e.response?.status===404)this.$emit('exit')
      }finally{this.loading=false}
    },
    async add(){
      this.busy=true
      try{
        const used=new Set(this.rows.map(r=>r.id))
        this.choices=(await drugOptions()).filter(d=>!used.has(d.id))
        if(!this.choices.length)return this.$message.info('没有可添加的药品，请先在药品信息中登记新品种')
        this.editing=null
        this.selected=null
        this.amount=''
        this.open=true
      }catch{/* 请求错误由全局拦截器提示 */}finally{this.busy=false}
    },
    edit(row){
      this.editing=row
      this.amount=String(row.quantity)
      this.open=true
    },
    async write(action,message,reset=false){
      if(this.busy)return
      this.busy=true
      try{
        await action()
        this.open=false
        if(reset){this.keyword='';this.onlyEmpty=false}
        if(message)this.$message.success(message)
        await this.load()
      }catch(e){
        if([404,409].includes(e.response?.status)){
          this.open=false
          await this.load()
        }
      }finally{this.busy=false}
    },
    change(row,n){
      return this.write(()=>this.api.change(row.id,n,row.quantity),this.open?'数量已更新':'')
    },
    save(){
      if(!this.canSave)return
      if(this.editing)return this.change(this.editing,Number(this.amount))
      return this.write(()=>this.api.add(this.selected,Number(this.amount)),'已添加到本店',true)
    },
    async remove(row){
      try{
        await this.$confirm('确认从'+this.current.cityName+this.current.name+'移除“'+row.name+'”（库存 '+row.quantity+' 件）？本店数量将一并删除，其他药店和药品资料不受影响。','移除药品',
          {type:'warning',confirmButtonText:'确认移除',cancelButtonText:'取消'})
      }catch{return}
      return this.write(()=>this.api.remove(row),'已从本店移除')
    }
  }
}
</script>
