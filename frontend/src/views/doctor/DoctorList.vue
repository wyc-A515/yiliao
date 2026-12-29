<template>
  <CatalogList :requests="requests" />
</template>
<script>
import CatalogList from '../../components/CatalogList.vue'
import requests from '../../api/doctor'
export default {
  name:'DoctorList',
  components:{CatalogList},
  data:()=>({requests})
}
</script>
