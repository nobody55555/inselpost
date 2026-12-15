'use strict';
// Optional. Only needed when replacing the original sprite sheets or map.
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const dir=path.join(__dirname,'compact');
async function prepare(){
  fs.mkdirSync(dir,{recursive:true});
  for(const [name,width,quality] of [['see',1152,80],['post',640,81],['cargo',816,83]]){
    const target=path.join(dir,name+'.webp');
    const info=await sharp(path.join(__dirname,'../dist/assets',name+'.webp')).resize(width)
      .webp({quality,alphaQuality:88,effort:6}).toFile(target);
    console.log(name,info.width,info.height,info.size);
  }
}
prepare().catch(e=>{console.error(e);process.exitCode=1});
