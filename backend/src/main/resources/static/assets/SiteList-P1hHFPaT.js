import{c as t}from"./CityDirectory-CRe_7Coz.js";import{c as e}from"./SiteInventory-DW44c4j_.js";import{a as o}from"./site-DYj0NUn1.js";import"./CatalogList-DyFaS_IU.js";import"./index-DceWpNon.js";import"./city-Ds7zpB-N.js";const r={name:"SiteList",components:{CityDirectory:t,SiteInventory:e},data:()=>({requests:o})};r.template=`
<CityDirectory :requests="requests" v-slot="{entry,exit}">
  <SiteInventory :site="entry" :key="entry.id" @exit="exit"/>
</CityDirectory>
`;export{r as default};
