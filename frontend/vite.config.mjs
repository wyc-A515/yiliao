import {defineConfig} from 'vite'
import compiler from 'vue-template-compiler'

// Vue 2.6 使用同版本的单文件组件解析器，模板交由完整版 Vue 编译。
const vue2={
  name:'vue2-sfc',
  enforce:'pre',
  transform(source,id){
    if(!id.endsWith('.vue'))return
    const {template,script,styles}=compiler.parseComponent(source)
    if(!template||!script||styles.length)throw Error('请提供 template、script 并在 style.css 中维护样式')
    const {errors}=compiler.compile(template.content)
    if(errors.length)throw Error(errors.join('\n'))
    return script.content.replace('export default','const component =')+
      '\ncomponent.template='+JSON.stringify(template.content)+'\nexport default component'
  }
}
export default defineConfig({
  plugins:[vue2],
  resolve:{alias:[{find:/^vue$/,replacement:'vue/dist/vue.esm.js'}]},
  server:{host:'127.0.0.1',proxy:{'/api':'http://127.0.0.1:8080'}},
  build:{outDir:'../backend/src/main/resources/static',emptyOutDir:true}
})
