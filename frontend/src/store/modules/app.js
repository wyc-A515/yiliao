export default {
  state:()=>({user:null,epoch:0}),
  mutations:{session(s,user){s.user=user;s.epoch++}},
  actions:{
    async loadMenu({commit},{api,register}){
      const user=await api.get('/permissions')
      register(user.data.permissions)
      commit('session',user)
      return user
    }
  }
}
