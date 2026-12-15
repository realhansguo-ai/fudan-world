// Rebuild the unit-level review sheet from the same records as the game.
import {writeFile} from 'node:fs/promises'
import {zones,north} from '../precincts.js'
import {doorstep} from '../layout.js'
const rows=[['游戏楼名','OSM 轮廓','校图同排编号（西至东）','立面依据','关联公共空间（历史）','屋顶水箱记录','东向米','南向米','入口候选墙段','观察点游戏 X','观察点游戏 Z','参考网址']]
for(const zone of ['S','P','N'])for(const u of Object.values(zones[zone])){
 const [title,x,z,,,,source]=doorstep(u)
 const url=u.profile==='xide'?'https://news.fudan.edu.cn/2015/1030/c54a71893/page.htm':
   u.common?'https://www.thepaper.cn/newsDetail_forward_2701064':
   u.zone!=='N'?'https://jijian.fudan.edu.cn/c9/cd/c43607a641485/page.htm':
   source==='组团实景'?'https://iso.fudan.edu.cn/8b/c5/c16868a166853/page.htm':'https://xxgk.fudan.edu.cn/cf/1e/c5195a511774/page.htm'
 rows.push([title,u.b.id,u.group.join('、'),source,u.common||'',u.tank?'2012 年清洗通知':'',
    ...north(u.centre).map(Math.round),u.entry.i,x.toFixed(1),z.toFixed(1),url])
}
await writeFile(new URL('dorms.csv',import.meta.url),'\ufeff'+rows.map(row=>row.join(',')).join('\r\n')+'\r\n')
