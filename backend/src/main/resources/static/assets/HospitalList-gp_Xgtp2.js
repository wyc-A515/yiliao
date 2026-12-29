import{c as t}from"./CityDirectory-BnAOJxYM.js";import{r as e,c as o}from"./hospital-BEf4lwzh.js";import"./CatalogList-CUCnijK2.js";import"./index-ABPvhnBo.js";import"./SiteMap-Bz8LGzRn.js";import"./city-VcL9nhY4.js";import"./doctor-DA_rxcvq.js";const r={name:"HospitalList",components:{CityDirectory:t,DepartmentList:o},data:()=>({requests:e})};r.template=`
<CityDirectory hospitals :requests="requests" v-slot="{entry,exit}">
  <DepartmentList :hospital="entry" :key="entry.id" @exit="exit"/>
</CityDirectory>
`;export{r as default};
