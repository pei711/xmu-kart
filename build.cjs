const fs=require('fs'),es=require('esbuild')
const body=es.buildSync({entryPoints:['main.js'],bundle:true,write:false,minify:true,loader:{'.jpg':'dataurl','.hdr':'binary','.rgb':'binary'},legalComments:'none',target:'es2020'}).outputFiles[0].text
fs.writeFileSync('厦园飞车.html',fs.readFileSync('index.html','utf8').replace('/*BUNDLE*/',()=>body.replace(/<\/script/gi,'<\\/script')).replace('</body>',()=>'<script type="text/plain">'+fs.readFileSync('node_modules/three/LICENSE','utf8')+'</script></body>'))
// Keep the GitHub Pages entry point identical to the offline build.
fs.mkdirSync('docs',{recursive:true})
fs.copyFileSync('厦园飞车.html','docs/index.html')
