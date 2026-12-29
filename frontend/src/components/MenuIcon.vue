<template>
  <svg class="menu-icon" width="20" height="20" viewBox="0 0 24 24"
       aria-hidden="true" focusable="false" fill="none" stroke="currentColor"
       stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
    <path :d="shape" />
  </svg>
</template>
<script>
// 用路由匹配图标，让管理和查询菜单共用同一套图形。
const shapes = {
  '/map':'M2 5L8 2L16 5L22 2V19L16 22L8 19L2 22Z M8 2V19 M16 5V22',
  '/home': 'M3 10 12 2.5 21 10v9a2 2 0 0 1-2 2h-4v-8H9v8H5a2 2 0 0 1-2-2Z',
  '/doctors': 'M6 3H3v5a5 5 0 0 0 10 0V3h-3 M6 2v2 M10 2v2 M8 13v2.5a5.5 5.5 0 0 0 11 0V13 M21.5 10.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
  '/hospitals': 'M6 21V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v17 M6 9H2v12h20V9h-4 M12 5v6 M9 8h6 M10 21v-6h4v6',
  '/departments': 'M9 2h6v6H9Z M12 8v4 M5 16v-4h14v4 M2 16h6v6H2Z M16 16h6v6h-6Z',
  '/companies': 'M2 21h20 M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16 M10 21v-5h4v5 M9 7.5h1 M14 7.5h1 M9 11.5h1 M14 11.5h1',
  '/company-policies': 'M8 5H6a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2 M9 2h6a1 1 0 0 1 1 1v3H8V3a1 1 0 0 1 1-1Z M8 11h8 M8 15h8 M8 18h4',
  '/cities': 'M2 21h20 M3 21V10l6-2v13 M9 8V4l7-2v19 M16 10l5 2v9 M6 13v.5 M6 17v.5 M12.5 7v.5 M12.5 11v.5 M12.5 15v.5',
  '/insurance-policies': 'M12 2Q16 5 21 5v6c0 5-4 9-9 11-5-2-9-6-9-11V5q5 0 9-3Z M9 11.5h6 M12 8.5v6',
  '/drugs': 'M4 12.5 12.5 4a5.3 5.3 0 0 1 7.5 7.5L11.5 20A5.3 5.3 0 0 1 4 12.5Z M8.25 8.25l7.5 7.5',
  '/materials': 'M2 6a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z M2 10h20',
  '/sites': 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z'
}

export default {
  name: 'MenuIcon',
  props: { path: { type: String, required: true } },
  computed: {
    shape(){ return shapes[this.path] || 'M4 4h16v16H4Z M4 12h16 M12 4v16' }
  }
}
</script>
