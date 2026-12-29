export default {
  user:s=>s.app.user,
  menus:s=>s.app.user?.data.permissions||[],
  features:s=>s.app.user?.data.features||{}
}
