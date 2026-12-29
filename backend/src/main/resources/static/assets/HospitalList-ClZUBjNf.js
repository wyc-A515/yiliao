import{c as t}from"./CityDirectory-CRe_7Coz.js";import{r as e,c as o}from"./hospital-Hs-zdwsg.js";import"./CatalogList-DyFaS_IU.js";import"./index-DceWpNon.js";import"./site-DYj0NUn1.js";import"./city-Ds7zpB-N.js";import"./doctor-rl_zOlKj.js";const r={name:"HospitalList",components:{CityDirectory:t,DepartmentList:o},data:()=>({requests:e})};r.template=`
<CityDirectory hospitals :requests="requests" v-slot="{entry,exit}">
  <DepartmentList :hospital="entry" :key="entry.id" @exit="exit"/>
</CityDirectory>
`;export{r as default};
