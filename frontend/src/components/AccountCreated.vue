<template>
  <el-dialog title="医师账号创建成功" :visible="true" width="460px"
             :close-on-click-modal="false" @close="$emit('dismiss')">
    <div class="account-receipt">
      <p>初始密码仅在本次创建后显示，关闭后无法再次查看。请安全交给对应医师。</p>
      <dl>
        <template v-for="(value,label) in fields">
          <dt :key="label">{{label}}</dt>
          <dd :key="label+'-value'">{{value}}</dd>
        </template>
      </dl>
      <small>复制内容包含密码，交接后请清理剪贴板。</small>
    </div>
    <div slot="footer">
      <el-button @click="copy">复制信息</el-button>
      <el-button type="primary" @click="$emit('dismiss')">确认关闭</el-button>
    </div>
  </el-dialog>
</template>
<script>
export default {
  props:{account:{type:Object,required:true}},
  computed:{
    fields(){
      const {name,doctorNo,username,password}=this.account
      return {'医师姓名':name,'医师编号':doctorNo,'登录账号':username,'初始密码':password}
    }
  },
  methods:{
    async copy(){
      const text=Object.entries(this.fields).map(([key,value])=>key+'：'+value).join('\n')
      try{
        await navigator.clipboard.writeText(text)
        this.$message.success('账号信息已复制')
      }catch{
        this.$message.warning('浏览器无法自动复制，请选中账号信息手动复制')
      }
    }
  }
}
</script>
