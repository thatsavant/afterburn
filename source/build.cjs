const fs=require('fs'),es=require('esbuild')
const js=es.buildSync({entryPoints:['main.js'],bundle:true,minify:true,write:false,target:'es2020',legalComments:'none'}).outputFiles[0].text
fs.writeFileSync('../public/index.html',fs.readFileSync('template.html','utf8').replace('/*BUNDLE*/',()=> '/*'+fs.readFileSync(require('path').resolve(require.resolve('three'),'../../LICENSE'),'utf8')+'*/\n'+js.replace(/<\/script/gi,'<\\/script')))
