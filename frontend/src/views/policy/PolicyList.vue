<template>
  <CatalogList :requests="requests" />
</template>
<script>
import CatalogList from '../../components/CatalogList.vue'
import requests from '../../api/policy'
export default {
  name:'PolicyList',
  components:{CatalogList},
  data:()=>({requests})
}
</script>
