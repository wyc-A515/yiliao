<template>
  <CatalogList :requests="requests" />
</template>
<script>
import CatalogList from '../../components/CatalogList.vue'
import requests from '../../api/insurance'
export default {
  name:'InsuranceList',
  components:{CatalogList},
  data:()=>({requests})
}
</script>
