<template>
  <div class="doctor-account">
    <el-dropdown trigger="click" @command="choose">
      <button class="account-trigger" type="button" aria-haspopup="true">
        <span class="account-avatar" aria-hidden="true">{{initial}}</span>
        <strong>{{user.displayName || user.username}}</strong> 医师
        <i class="el-icon-arrow-down" aria-hidden="true"></i>
      </button>
      <el-dropdown-menu slot="dropdown">
        <el-dropdown-item command="profile">个人中心</el-dropdown-item>
        <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
      </el-dropdown-menu>
    </el-dropdown>

    <el-dialog :title="titles[mode]" :visible.sync="visible" width="560px" top="9vh"
      :close-on-click-modal="false" :show-close="!saving" :close-on-press-escape="!saving"
      @close="clearForm" custom-class="account-dialog">
      <template v-if="mode==='profile'">
        <div v-if="loading" class="account-state">正在读取个人信息…</div>
        <div v-else-if="!info" class="account-state">
          无法读取个人信息 <el-button type="text" @click="choose('profile')">重试</el-button>
        </div>
        <template v-else>
          <div class="account-identity">
            <span class="account-avatar" aria-hidden="true">{{Array.from(info.name)[0]}}</span>
            <div><strong>{{info.name}}</strong><span>{{info.title}}</span>
              <div>医师编号　{{info.doctorNo}}</div>
            </div>
          </div>
          <dl class="account-work">
            <div><dt>所在城市</dt><dd>{{info.cityName}}</dd></div>
            <div><dt>所属医院</dt><dd>{{info.hospitalName || '待管理员补充'}}</dd></div>
            <div><dt>所属科室</dt><dd>{{info.departmentName}}</dd></div>
          </dl>
          <p class="account-note">如需更正医师档案，请联系管理员。</p>
          <h3>账号安全</h3>
          <div class="account-line">登录名 <strong>{{info.username}}</strong>
            <el-button type="text" @click="choose('username')">修改登录名</el-button>
          </div>
          <div class="account-line">登录密码 <span aria-label="密码已隐藏">••••••••</span>
            <el-button type="text" @click="choose('password')">修改密码</el-button>
          </div>
        </template>
      </template>
      <el-form v-else-if="visible" :key="mode" label-position="top" @submit.native.prevent="save">
        <p class="account-note">当前登录名　<strong>{{user.username}}</strong></p>
        <el-form-item label="当前密码" for="account-current" :error="errors.currentPassword">
          <el-input id="account-current" v-model="currentPassword" type="password" auto-complete="current-password"
            placeholder="请输入当前密码" @input="errors.currentPassword=''"/>
        </el-form-item>
        <el-form-item v-if="mode==='username'" label="新登录名" for="account-name" :error="errors.username">
          <el-input id="account-name" v-model="username" auto-complete="off" placeholder="请输入新的登录名，最多 64 个字符"
            @input="errors.username=''"/>
        </el-form-item>
        <template v-else>
          <el-form-item label="新密码" for="account-new" :error="errors.newPassword">
            <el-input id="account-new" v-model="newPassword" type="password" auto-complete="new-password"
              placeholder="请输入与当前密码不同的新密码" @input="errors.newPassword='';errors.confirm=''"/>
          </el-form-item>
          <el-form-item label="确认新密码" for="account-confirm" :error="errors.confirm">
            <el-input id="account-confirm" v-model="confirm" type="password" auto-complete="new-password"
              placeholder="请再次输入新密码" @input="errors.confirm=''"/>
          </el-form-item>
        </template>
        <p class="account-note">保存后所有设备都会退出，请使用{{mode==='username'?'新登录名和原密码':'原登录名和新密码'}}重新登录。</p>
        <div class="account-actions">
          <el-button :disabled="saving" @click="cancel">取消</el-button>
          <el-button type="primary" native-type="submit" :loading="saving">保存并重新登录</el-button>
        </div>
      </el-form>
    </el-dialog>
  </div>
</template>
<script>
function emptyForm(){
  return {currentPassword:'',username:'',newPassword:'',confirm:'',errors:{}}
}
export default {
  data:()=>({...emptyForm(),visible:false,loading:false,saving:false,info:null,mode:'profile',
    titles:{profile:'个人中心',username:'修改登录名',password:'修改密码'}}),
  computed:{initial(){return Array.from(this.user.displayName || this.user.username)[0]}},
  methods:{
    clearForm(){Object.assign(this,emptyForm())},
    cancel(){
      this.clearForm()
      this.mode='profile'
    },
    async choose(mode){
      if(mode==='logout')return this.$emit('logout')
      this.clearForm()
      this.mode=mode
      this.visible=true
      if(mode!=='profile')return
      this.info=null
      this.loading=true
      try{this.info=await this.$api.get('/me')}catch{}finally{this.loading=false}
    },
    async save(){
      if(this.saving)return
      const currentPassword=this.currentPassword
      if(!currentPassword)return this.errors={currentPassword:'请输入当前密码'}
      const rename=this.mode==='username'
      const username=this.username.trim()
      if(rename){
        if(!username)return this.errors={username:'请填写新登录名'}
        if(username===this.user.username)return this.errors={username:'新登录名与当前登录名相同'}
      }else{
        if(!this.newPassword.trim())return this.errors={newPassword:'请输入新密码'}
        if(this.newPassword===currentPassword)return this.errors={newPassword:'新密码不能与当前密码相同'}
        if(this.newPassword!==this.confirm)return this.errors={confirm:'两次输入的密码不一致'}
      }
      this.saving=true
      try{
        const body=rename?{currentPassword,username}:{currentPassword,newPassword:this.newPassword}
        await this.$api.put('/me/'+this.mode,body,{formRequest:true})
        this.clearForm()
        this.visible=false
        this.$message.success((rename?'登录名':'密码')+'已修改，请重新登录')
        this.$store.commit('session',null)
        this.$router.replace('/login').catch(()=>{})
      }catch(e){
        const problem=e.response?.data
        if(problem?.field==='request')this.$message.error(problem.message)
        else if(problem?.field)this.errors={[problem.field]:problem.message}
      }finally{this.saving=false}
    }
  }
}
</script>
