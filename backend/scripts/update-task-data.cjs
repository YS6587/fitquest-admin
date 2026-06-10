const mysql = require('mysql2/promise');

async function main() {
  const conn = await mysql.createConnection({
    host: 'localhost', port: 3306, user: 'root', password: 'fitquest2026', database: 'fitness_gamification'
  });

  const updates = [
    {id:'task_daily_01', steps:['打开场馆大灯和走廊灯','开启空调系统，设置适宜温度（22-24°C）','检查所有健身设备是否正常运行','确认音响系统和WiFi正常工作'], tips:['建议提前30分钟到岗，确保会员到达时环境已准备就绪','每日开店检查清单可贴在值班室墙上']},
    {id:'task_daily_04', steps:['查看今日预约名单和到期会员列表','拨打邀约电话，使用标准话术','记录客户回应和到店意向','对高意向客户发送确认短信'], tips:['最佳邀约时间：工作日上午10-11点，下午3-5点','避免午休和用餐时间','使用热情但专业的语气']},
    {id:'task_daily_05', steps:['微笑迎接到店顾客','引导顾客填写登记表','介绍场馆设施和服务','带领顾客参观场馆','推荐适合的体验项目'], tips:['记住顾客姓名会让ta感到被重视','介绍时突出场馆的特色和优势','留意顾客的兴趣点，针对性推荐']},
    {id:'task_daily_06', steps:['测量顾客身高体重','进行体脂率测试','测量各部位围度','评估体态问题','生成体测报告'], tips:['体测前确认顾客无空腹等不适','用通俗语言解释体测数据','对比健康标准给出专业建议']},
    {id:'task_daily_07', steps:['根据体测结果分析顾客需求','制定分阶段训练计划','列出每周训练频率和内容','制定饮食建议','与顾客确认计划并调整'], tips:['计划要切合实际，不要过于激进','考虑顾客的工作时间安排','设置可量化的短期和长期目标']},
    {id:'task_daily_08', steps:['提前10分钟准备训练场地和器械','带领顾客做热身运动','按计划进行训练指导','记录训练数据和顾客反馈','做拉伸放松并预约下次课程'], tips:['热身至少5-10分钟，预防受伤','训练中多给予鼓励和正向反馈','及时纠正动作姿势，确保安全']},
    {id:'task_daily_09', steps:['了解顾客的训练目标和预算','介绍私教课程的价值和优势','分享成功案例','解答顾客疑问和顾虑','引导顾客做出购买决定'], tips:['先了解需求再推荐，不要直接推销','用数据说话：私教学员效果对比','提供试课体验降低决策门槛']},
    {id:'task_daily_10', steps:['准备清洁工具和消毒液','对器械表面进行擦拭消毒','清洁地面和镜子','补充洗手液和纸巾'], tips:['使用对器械无害的专用清洁剂','注意角落和缝隙的清洁','清洁后保持通风']},
    {id:'task_daily_12', steps:['逐台检查设备运行状态','记录异常设备','测试安全装置','填写巡检记录表'], tips:['发现异常立即贴上"暂停使用"标识','拍照记录设备问题','及时上报需要维修的设备']},
    {id:'task_daily_13', steps:['关闭所有设备和电源','检查门窗是否锁好','关闭空调和照明','开启安防系统'], tips:['最后离开前再巡视一遍场馆','确认更衣室无遗留物品','检查水龙头是否关闭']},
  ];

  for (const u of updates) {
    await conn.execute('UPDATE tasks SET steps=?, tips=? WHERE id=?', [JSON.stringify(u.steps), JSON.stringify(u.tips), u.id]);
    console.log('✅', u.id, u.title || '');
  }

  const [rows] = await conn.execute('SELECT id, LEFT(steps,50) as s, LEFT(tips,50) as t FROM tasks WHERE id IN (?,?,?)', ['task_daily_01','task_daily_04','task_daily_08']);
  for (const r of rows) console.log(r.id, 'steps:', r.s, 'tips:', r.t);
  
  await conn.end();
}

main().catch(console.error);
