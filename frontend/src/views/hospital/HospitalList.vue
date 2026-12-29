<template>
  <CityDirectory hospitals :requests="requests" v-slot="{entry,exit}">
    <DepartmentList :hospital="entry" :key="entry.id" @exit="exit"/>
  </CityDirectory>
</template>
<script>
import CityDirectory from '../../components/CityDirectory.vue'
import DepartmentList from '../department/DepartmentList.vue'
import requests from '../../api/hospital'
export default {
  name:'HospitalList',
  components:{CityDirectory,DepartmentList},
  data:()=>({requests})
}
</script>
