import{r as l}from"./site-DYj0NUn1.js";import{r as a}from"./doctor-rl_zOlKj.js";import{c as n}from"./index-DceWpNon.js";const o=l("/departments"),r={name:"DepartmentList",components:{MenuIcon:n},props:{hospital:{type:Object,required:!0}},data(){return{showDoctors:!1,dept:null,departmentCount:this.hospital.departmentCount,doctorCount:this.hospital.doctorCount,departmentPage:1,departmentSearch:"",rows:[],page:1,size:10,total:0,keyword:"",number:"",filter:{},loading:!1,failed:!1,sequence:0,profile:null,editing:!1,editId:null,name:"",saving:!1,error:""}},created(){this.load()},methods:{async load(t=this.page){const e=++this.sequence;this.loading=!0,this.failed=!1;const s={...this.filter,page:t,size:this.size,hospitalId:this.hospital.id};this.dept&&(s.departmentId=this.dept.id);try{const i=await(this.showDoctors?a:o).list(s);if(e!==this.sequence)return;if(t>1&&!i.items.length)return this.load(Math.max(1,Math.ceil(i.total/this.size)));this.rows=i.items,this.total=i.total,!this.filter.name&&!this.filter.doctorNo&&!this.dept&&(this.showDoctors?this.doctorCount=i.total:this.departmentCount=i.total),this.page=t}catch{e===this.sequence&&(this.failed=!0)}finally{e===this.sequence&&(this.loading=!1)}},search(){this.filter={name:this.keyword.trim()},this.showDoctors&&(this.filter.doctorNo=this.number.trim()),this.load(1)},reset(){this.number=this.keyword="",this.search()},showPhysicians(t){this.showDoctors||(this.departmentPage=this.page,this.departmentSearch=this.filter.name||""),this.showDoctors=!0,this.dept=t,this.rows=[],this.total=0,this.reset()},showDepartments(){this.showDoctors&&(this.showDoctors=!1,this.dept=null,this.rows=[],this.total=0,this.keyword=this.departmentSearch,this.filter={name:this.keyword},this.load(this.departmentPage))},edit(t){this.editId=t==null?void 0:t.id,this.name=(t==null?void 0:t.name)||"",this.error="",this.editing=!0},async save(){var t,e;if(!this.saving){if(!this.name.trim()){this.error="请输入科室名称";return}this.saving=!0;try{await o.save(this.editId,{hospitalId:this.hospital.id,name:this.name.trim()}),this.editing=!1,this.$message.success(this.editId?"科室已更新":"科室已添加"),this.keyword="",this.filter={},this.load(this.editId?this.page:Math.ceil((this.departmentCount+1)/this.size)),this.editId||this.departmentCount++}catch(s){this.error=((e=(t=s.response)==null?void 0:t.data)==null?void 0:e.message)||"保存失败，请稍后重试"}finally{this.saving=!1}}},async remove(t){try{await this.$confirm("确定删除「"+this.hospital.name+"」的「"+t.name+"」吗？","删除科室",{type:"warning"}),await o.remove(t.id),this.departmentCount--,this.$message.success("科室已删除"),this.load()}catch{}}}};r.template=`
<div class="directory">
  <nav class="dir-path" aria-label="医院导航">
    <button @click="$emit('exit')"><i class="el-icon-arrow-left"></i> 返回{{hospital.cityName}}医院列表</button>
    <i class="el-icon-arrow-right"></i>
    <h2>{{hospital.name}}</h2>
    <span>{{hospital.cityName}}</span>
    <el-button type="text" @click="$router.push({path:'/map',query:{mode:'hospital',cityId:hospital.cityId,id:hospital.id}})">医院导航</el-button>
  </nav>
  <section class="panel" v-loading="loading">
    <div class="hospital-tabs">
      <button :aria-pressed="!showDoctors" @click="showDepartments">科室管理 <b>{{departmentCount}}</b></button>
      <button :aria-pressed="showDoctors" @click="showPhysicians(null)">全院医师 <b>{{doctorCount}}</b></button>
    </div>
    <div class="filters">
      <el-tag v-if="dept" closable @close="showPhysicians(null)">{{dept.name}}</el-tag>
      <el-input v-model="keyword" :placeholder="showDoctors?'搜索医师姓名':'搜索科室名称'" clearable @clear="search" @keyup.enter.native="search"></el-input>
      <el-input v-if="showDoctors" v-model="number" placeholder="医师编号" clearable @clear="search" @keyup.enter.native="search"></el-input>
      <el-button type="primary" @click="search">查询</el-button>
      <el-button @click="reset">重置</el-button>
      <el-button v-if="!showDoctors" class="dir-add" type="primary" icon="el-icon-plus" @click="edit(null)">新增科室</el-button>
    </div>
    <div v-if="failed"><el-button @click="load()">重新加载</el-button></div>
    <p v-else-if="!rows.length&&!loading" class="dir-empty">{{filter.name||filter.doctorNo?'没有符合条件的记录':!showDoctors?'本院暂无科室，点击「新增科室」开始添加':dept?'本科室暂无登记医师':'本院暂无登记医师'}}</p>
    <div v-else-if="!showDoctors" class="dir-grid">
      <article v-for="item in rows" :key="item.id">
        <button class="dir-card" @click="showPhysicians(item)">
          <span class="dir-symbol"><MenuIcon path="/departments"/></span>
          <strong>{{item.name}}</strong>
          <span>{{item.doctorCount}} 位医师</span>
          <b>查看医师 <i class="el-icon-arrow-right"></i></b>
        </button>
        <div class="dir-actions">
          <el-button type="text" @click="edit(item)">编辑</el-button>
          <el-button type="text" class="danger" @click="remove(item)">删除</el-button>
        </div>
      </article>
    </div>
    <el-table v-else :data="rows">
      <el-table-column prop="doctorNo" label="医师编号" min-width="115"></el-table-column>
      <el-table-column prop="name" label="姓名" min-width="110"></el-table-column>
      <el-table-column prop="departmentName" label="所属科室" min-width="130"></el-table-column>
      <el-table-column prop="title" label="职称" min-width="120"></el-table-column>
      <el-table-column label="操作" width="110"><template slot-scope="s">
        <el-button type="text" @click="profile=s.row">个人信息</el-button>
      </template></el-table-column>
    </el-table>
    <el-pagination v-if="total>size" :key="showDoctors" :current-page="page" :page-size="size" :total="total" layout="total,prev,pager,next" @current-change="load"></el-pagination>
  </section>
  <el-dialog :title="editId?'编辑科室':'新增科室'" :visible.sync="editing" width="430px" :close-on-click-modal="false">
    <el-form label-position="top" @submit.native.prevent="save">
      <p>所属医院　{{hospital.name}}</p>
      <el-form-item label="科室名称" required :error="error">
        <el-input v-model="name" maxlength="64" placeholder="请输入科室名称" @input="error=''"></el-input>
      </el-form-item>
    </el-form>
    <div slot="footer"><el-button @click="editing=false">取消</el-button><el-button type="primary" :loading="saving" @click="save">保存</el-button></div>
  </el-dialog>
  <el-dialog title="医师个人信息" :visible="!!profile" @close="profile=null" width="450px">
    <dl v-if="profile" class="dir-detail">
      <dt>姓名</dt><dd>{{profile.name}}</dd><dt>医师编号</dt><dd>{{profile.doctorNo}}</dd>
      <dt>职称</dt><dd>{{profile.title}}</dd><dt>所属城市</dt><dd>{{profile.cityName}}</dd>
      <dt>所属医院</dt><dd>{{profile.hospitalName}}</dd><dt>所属科室</dt><dd>{{profile.departmentName}}</dd>
    </dl>
  </el-dialog>
</div>
`;const m=l("/hospitals");export{r as c,m as r};
