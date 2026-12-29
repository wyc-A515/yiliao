<template>
  <CatalogList :requests="requests" />
</template>
<script>
import CatalogList from '../../components/CatalogList.vue'
import requests from '../../api/drug'
export default {
  name:'DrugList',
  components:{CatalogList},
  data:()=>({requests})
}
</script>
