<template>
  <CityDirectory :requests="requests" v-slot="{entry,exit}">
    <SiteInventory :site="entry" :key="entry.id" @exit="exit"/>
  </CityDirectory>
</template>
<script>
import CityDirectory from '../../components/CityDirectory.vue'
import SiteInventory from './SiteInventory.vue'
import requests from '../../api/site'
export default {
  name:'SiteList',
  components:{CityDirectory,SiteInventory},
  data:()=>({requests})
}
</script>
