<template>
  <a v-if="valid" class="official-link" :href="url" target="_blank" rel="noopener noreferrer" title="在新标签页打开国家医保局原文">查看原文
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
      <path d="M6 3H2v11h11V9M8 2h6v6M14 2 6 10"/>
    </svg>
  </a>
</template>
<script>
export default {
  props:{url:String},
  computed:{
    valid(){return /^https:\/\/www\.nhsa\.gov\.cn\/art\/\d{4}\/\d{1,2}\/\d{1,2}\/art_\d+_\d+\.html$/.test(this.url)}
  }
}
</script>
