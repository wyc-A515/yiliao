<template>
    <div class="login">
      <section class="cover"><div class="brand"><b>✚</b> 智慧数字医疗信息管理系统</div>
      <svg viewBox="0 0 600 340" aria-hidden="true">
        <g fill="none" stroke="#a5eeff" opacity=".55"><circle cx="300" cy="170" r="155"/><circle cx="300" cy="170" r="126" stroke-dasharray="3 8"/><circle cx="300" cy="170" r="101"/></g>
        <path fill="#ffffff22" stroke="#c1f5ff" stroke-width="3" d="M267 82h66v55h55v66h-55v55h-66v-55h-55v-66h55z"/>
        <path fill="none" stroke="white" stroke-width="4" stroke-linejoin="round" d="M14 175h166l18-16 22 35 21-19h32l22-67 22 122 23-55h245"/>
        <g fill="#a5eeff"><circle cx="145" cy="175" r="8"/><circle cx="398" cy="92" r="6"/><circle cx="372" cy="307" r="8"/></g>
      </svg><h1>医药资料，集中查阅</h1><p>医师档案　 /　 药品与政策　 /　 销售网点</p></section>
      <form @submit.prevent="login"><small>YILIAO　 /　 工作台</small><h1>欢迎登录</h1><p>请使用管理员分配的账号</p>
      <label>登录账号</label><el-input v-model="username" autocomplete="username" placeholder="请输入账号" prefix-icon="el-icon-user"></el-input>
      <label>密码</label><el-input type="password" autocomplete="current-password" v-model="password" placeholder="请输入密码"></el-input>
      <el-button type="primary" native-type="submit" :loading="busy" :disabled="!username.trim()||!password">登 录</el-button></form>
    </div>
</template>
<script>
import {api} from '../api'
export default {
  data:()=>({username:'',password:'',busy:false}),
  methods:{
    async login(){
      if(this.busy)return
      this.busy=true
      try{
        const result=await api.post('/auth/login',{username:this.username.trim(),password:this.password})
        this.$emit('signed-in',result.csrf)
      }catch{}finally{this.password='';this.busy=false}
    }
  }
}
</script>
