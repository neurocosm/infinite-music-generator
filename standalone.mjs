// Run from the repository root with Node 24.
import {readFileSync,writeFileSync} from 'node:fs'
const read=name=>readFileSync(name,'utf8')
const modules=['score','voices','audio','improv','metamorphosis','evolving','rotation','covers'].map(n=>read(n+'.js')).join('\n')
const page=read('index.html').replace('<script type="module">',()=>'<script type="module">\n'+modules).replace(/^import .* from '\.\/.*\.js'\s*$/gm,'')
writeFileSync(process.argv[2]||'ACME-Chemistry.html',page)
