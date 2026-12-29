# 智慧数字医疗信息管理系统

本项目对应需求 FR-01 至 FR-09，供课程演示和开发使用。演示数据均为虚构资料。

## 用 IDEA 启动

1. 用 IDEA 打开项目根目录 `yiliao`，按 Maven 项目加载，选择 JDK 17。
2. 打开 `backend/src/main/java/com/yiliao/YiliaoApplication.java`，点击 `main` 方法旁的绿色三角形运行。
3. 控制台出现 `Started YiliaoApplication` 后，访问 http://127.0.0.1:8080/ 。使用完毕后点击 IDEA 的停止按钮。

项目已包含前端页面。此电脑已配置独立的 MySQL 8.0 实例，默认运行配置为 `mysql-local`。IDEA 的 Active profiles 留空即可。项目启动时会检查 3307 端口，必要时自动启动本机专用实例。停止网站后，数据库可以继续在后台运行。

## 本机登录与数据

本机业务数据从 H2 迁入 MySQL，保留原有网站账号和密码。管理员可通过「医院管理」为医师重置密码。以下初始账号只用于独立的 `demo` 测试环境，已迁移账号的密码以原来设置的为准。

| 角色 | 用户名 | 初始密码 | 权限 |
| --- | --- | --- | --- |
| 管理员 | admin | Admin123! | 维护十类资料、医师账号和数据面板 |
| 医师 | doctor | Doctor123! | 查询七类业务资料及详情 |

演示口令仅用于本机。使用虚构数据，勿录入真实医疗资料。

在数据库管理工具中选择 MySQL，主机填 `127.0.0.1`，端口填 `3307`，数据库名填 `yiliao`，账号填 `yiliao_app`，启用 SSL。密码保存在本机 `%LOCALAPPDATA%\YiliaoMySQL\mysql-local.properties` 的 `DB_PASSWORD` 项。原有 3306 服务独立运行。

本机 MySQL 数据目录为 `%LOCALAPPDATA%\YiliaoMySQL\db`，实例配置为同级的 `my.ini`。同级的 `admin.cnf` 仅供维护新实例使用。请勿分享凭据文件或提交到仓库。备份时使用 MySQL 导出工具，并一并保存项目下的 `data/images` 药品图片。旧 H2 文件不再随项目启动，后续修改只写入 MySQL。

如需停掉专用实例，先停止 IDEA 中的网站，再在 PowerShell 执行以下命令。

```powershell
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqladmin.exe" "--defaults-file=$env:LOCALAPPDATA\YiliaoMySQL\admin.cnf" shutdown
```

## 独立测试

测试脚本显式使用 `demo` 配置，H2 数据只存在内存中，停止测试后自动清空。平时录入资料时请使用默认的 MySQL 配置。

## 医师登记

管理员在「医院管理」中选择城市并维护医院，点击医院名称或「进入医院」后，在「科室管理」中新增、编辑和删除科室。点击科室可查看本科室医师，切换到「全院医师」可按姓名或编号查找本院所有医师并查看个人信息。登记医师时依次选择城市、医院、科室和职称。已有科室的医院不可直接更换城市，已有医师的科室不可直接更换医院。医师端仍只显示原有七类业务资料。

新建账号成功后显示一次账号信息，可复制交接。初始密码只取自当次表单。关闭后如忘记密码，请使用重置密码。

## 医药公司与城市信息

医药公司列表显示各公司的药品数量。点击操作栏中的「查看药品」可查询该公司旗下的药品。点击药品名称打开详情，可继续按城市查找销售网点和库存。

「城市信息」按所属城市统计医院、医师和药店。管理员可点击数量查看对应名单，进入医院查看科室，或进入药店查看药品。医师可查看城市汇总和药店明细。药店数只统计标记为药店的销售网点。在明细中重置搜索仍保留所选公司或城市。

## 销售地点

从侧栏进入「销售地点」或「销售地点查询」时，城市卡片显示各市网点总数，暂无网点的城市也可进入。从药品详情进入时，只显示有网点登记该药品的城市和对应网点数。缺货网点也计入登记数，选好城市后可查看库存。点击「返回城市列表」可切换城市，点击「查看全部城市」可清除药品筛选。医师可查看网点、药品清单和库存。仅管理员可维护网点和库存，新增网点自动归入当前城市。

## 医师个人中心

医师登录后，点击右上角姓名选择「个人中心」，即可查看姓名、医师编号、职称、城市、医院、科室和登录名。个人档案由管理员维护。旧档案尚未关联医院时，请联系管理员补充。

修改登录名或密码时输入当前密码。登录名须唯一，新密码须输入两次且一致。保存成功后，所有设备上的旧会话失效。改登录名后用新登录名和原密码登录，改密码后用原登录名和新密码登录。

个人中心使用 `GET /api/me`、`PUT /api/me/username` 和 `PUT /api/me/password`。后端根据当前会话确定本人身份，不接受客户端传入的目标账号编号。

升级旧版 MySQL 库前请先备份，按实际缺失的字段选择 docs/database 下的升级脚本。本机已完成迁移，无需重复建表。

## IDEA 开发

1. 用 IDEA 以 Maven 项目打开根目录 pom.xml，项目 SDK 和 Maven 运行 JDK 都选 17。可直接运行 com.yiliao.YiliaoApplication。仓库内含已构建的静态资源。
2. 前端为 Vue 2.6.11、Element UI 2.4.5、Vue Router、Vuex 和 Axios。进入 frontend 执行 npm ci 和 npm run dev，浏览器打开 Vite 输出的地址。开发代理指向本机 8080。
3. 修改前端后在 frontend 执行 npm run build，构建会重建 backend/src/main/resources/static。回到 IDEA 重新构建并运行项目。如需打包，在根目录执行 mvn clean package。
4. 根目录执行 mvn test 测试服务层。构建后在根目录执行 node docs/test/check.mjs 测试 HTTP 接口。需要 PATH 中的 java 为 JDK 17，Node.js 推荐 22，实测 20.15.1 可用。测试使用临时内存库，结束自动停止。

## 模块定位

后端使用 Spring Boot、Spring Security 和 MyBatis。登录由 AuthController 处理，MenuService 校验菜单节点并组装权限树。十类资料各有独立的 Controller、Service 接口、service/impl 实现和 Mapper XML。CatalogService 统一管理校验和写入事务，ResourceServiceImpl 在删除事务因约束冲突回滚后重新统计引用。药品图片由 ImageStore 管理。DashboardService 从数据库读取首页统计数据。

前端由 main.js 挂载 App.vue。登录、布局、业务页面分别位于 views/Login.vue、layout/index.vue 和 views 下的各业务目录。router/index.js 按菜单加载页面，store 管理会话和权限。各模块在 api 目录封装请求，通过 components/CatalogList.vue 复用表单及分页。首页的医师职称图按需加载 ECharts。保留 Vue 2.6.11，在 vite.config.mjs 中用同版本 vue-template-compiler 解析组件，样式集中在 style.css。业务写请求携带登录会话及 X-CSRF-TOKEN 请求头，令牌由 /api/permissions 返回。

运行浏览器回归测试前，在 Node.js 可解析的位置安装 playwright 并确保本机已安装 Chrome、JDK 17。构建后在项目根目录执行 node docs/test/ui.cjs。脚本使用独立的 H2 内存库和临时浏览器会话，测试结束后自动关闭。

| 模块 | 接口前缀 | 使用要点 |
| --- | --- | --- |
| M01 | /api/auth、/api/permissions | 登录、菜单、退出，业务空闲 1800 秒失效 |
| M02 | /api/doctors | 新增医师时同步创建登录账号，重置或删除后旧会话下次请求返回 401 |
| M10 | /api/hospitals | 先通过 /api/hospitals/cities 查看各市医院数，选择城市后管理该市医院，同一城市内名称唯一 |
| M10 | /api/departments | 科室按医院筛选，同一医院内名称唯一 |
| M03 | /api/companies | 更名后按外键展示新名称 |
| M04 | /api/company-policies | 公司和政策名组合查询 |
| M05 | /api/cities | 仅增查删，删除前核验医师及地点引用 |
| M06 | /api/insurance-policies | 支持多药品引用同一政策 |
| M07 | /api/drugs | multipart 模式，医保可清空，图片可替换 |
| M08 | /api/materials | 材料独立维护 |
| M09 | /api/sites | 城市筛选、同名网点、坐标可选 |
| E01 | /api/dashboard | DASHBOARD=false 可关闭 |
| E02 | /api/sites | AMAP_KEY 留空时使用高德外部搜索。启用需配置高德 Web JS Key 及其域名和安全代理，密钥不得写入前端 |

## 医疗地图

在项目根目录创建 Git 忽略的 `.env.amap.properties`，分别设置 `AMAP_KEY` 和 `AMAP_SECURITY_CODE`，也可使用同名环境变量。两项必须来自同一个高德 Web 端（JS API）应用。不要将安全密钥填入 Vue、截图或提交到仓库。服务端为登录后的地图请求附加安全密钥，浏览器仅使用 Web 端 Key。配置后重启 Spring Boot，再登录工作台。未配置或地图脚本加载失败时保留搜索入口，点击搜索会在新标签页打开高德地图。

- 「医疗地图」默认展示系统内可访问的医院或网点。「药品信息 → 地图找药」按药品编号查询库存，默认隐藏缺货网点。「医师管理 → 所在医院」使用医院编号定位，可继续查看科室。切换到「高德搜索」可查询站外地点，点击结果可定位并打开高德路线规划。选择「附近药店」以该地点为中心查找 3 公里范围内的药店，不需要获取用户定位。
- 「医院管理」或「销售地点」选择城市后可切换到「高德地图」。系统只标记本页已有坐标的记录，缺坐标时可以按名称查找。管理员在「医疗地图 → 替换示例地点」预览沈阳、大连、鞍山的高德候选，确认后在同一事务内更新原样例的城市、医院和药店。保留主键及原有业务关系。若原始名称或地址不匹配，整批停止。医师、科室、药品和库存均为课程示例。医院地址和坐标存放在首次启动创建的 hospital_geo 表中。
- 管理员可以在网点地图空白处选点，核对名称、地址和坐标后保存。医师可以查看网点药品清单，不能维护网点。
- 用 `node docs/test/map.cjs --mock` 测试角色、网点选点和页面跳转。用 `node docs/test/map.cjs` 测试真实高德搜索。二者均启动独立的本地 demo 数据库，需要 JDK 17、Chrome 和 Playwright。
- 当前课程服务器使用 `deploy/更新医疗地图.cmd` 更新已打包的 JAR。脚本先在本机联调高德，成功后校验 SSH 主机和现有服务，将旧 JAR 及已有地图配置备份到服务器的 `/var/backups/yiliao`，重启并检查首页与未登录接口。后端健康检查失败时尝试恢复旧版本。后端验证通过后自动备份并同步公网静态首页，单独重试前端可用 deploy/同步公网首页.cmd。地点替换需由管理员在网页中确认，应用备份不包含业务数据库。公网环境仍须在实际站点检查地图及域名白名单。

## 在其他电脑开发或部署到服务器

在其他电脑本地开发时，可通过环境变量 `DB_URL`、`DB_USER`、`DB_PASSWORD` 连接已启动的 MySQL 8。首次使用空库时按下文建表并设置 `ADMIN_PASSWORD`，已有完整备份时直接导入。自动启动只适用于已配置专用实例的这台电脑。

在空的 MySQL 8 数据库 yiliao（utf8mb4）执行一次 docs/database/mysql.sql。配置 SPRING_PROFILES_ACTIVE=mysql、DB_USER、DB_PASSWORD、ADMIN_PASSWORD，按需覆盖 DB_URL、IMAGE_DIR。管理员密码仅在空用户表首次启动时用于生成 BCrypt 摘要，首次建号后可移除 ADMIN_PASSWORD。MySQL 模式不导入演示账号。

服务器的 `mysql` 配置启用了 Secure 会话 Cookie，不读取本地专用实例配置。将 static 目录内容部署到 Nginx，按 deploy/nginx.conf 示例替换域名、证书和目录，经 HTTPS 访问。数据库和图片目录应一起备份。指定的课程依赖版本较旧，公开部署前应升级依赖并完成安全评审。

测试范围见 docs/test/验收记录.md。
