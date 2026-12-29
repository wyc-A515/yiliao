import{c as t}from"./CityDirectory-BnAOJxYM.js";import{c as e}from"./SiteInventory-Bl7ZuKXj.js";import{a as o}from"./CatalogList-CUCnijK2.js";import"./index-ABPvhnBo.js";import"./city-VcL9nhY4.js";import"./SiteMap-Bz8LGzRn.js";const r={name:"SiteList",components:{CityDirectory:t,SiteInventory:e},data:()=>({requests:o})};r.template=`
<CityDirectory :requests="requests" v-slot="{entry,exit}">
  <SiteInventory :site="entry" :key="entry.id" @exit="exit"/>
</CityDirectory>
`;export{r as default};
