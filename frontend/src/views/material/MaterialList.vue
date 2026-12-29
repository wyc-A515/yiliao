<template>
  <CatalogList :requests="requests" />
</template>
<script>
import CatalogList from '../../components/CatalogList.vue'
import requests from '../../api/material'
export default {
  name:'MaterialList',
  components:{CatalogList},
  data:()=>({requests})
}
</script>
