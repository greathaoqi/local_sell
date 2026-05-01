/**
 * 演示数据Seeder脚本
 * 运行: npx tsx backend/src/scripts/seeder.ts
 */

import { pool } from '../config/database.js';

async function seed() {
  console.log('🌱 开始填充演示数据...\n');

  try {
    // 1. 创建演示用户
    console.log('📝 创建演示用户...');
    const userIds = await seedUsers();

    // 2. 创建商家
    console.log('📝 创建商家...');
    const merchantIds = await seedMerchants(userIds);

    // 3. 创建商品
    console.log('📝 创建商品...');
    await seedProducts(merchantIds);

    // 4. 创建服务项目
    console.log('📝 创建服务项目...');
    await seedServices();

    // 5. 创建模拟订单
    console.log('📝 创建模拟订单...');
    await seedOrders(userIds, merchantIds);

    console.log('\n✅ 演示数据填充完成！');
    console.log('\n📋 演示账号:');
    console.log('   管理员: admin / admin123');
    console.log('   用户: 13800138000 (验证码: 123456)');

  } catch (err) {
    console.error('❌ 填充失败:', err);
    throw err;
  }
}

async function seedUsers() {
  // 检查是否已存在
  const existing = await pool.query('SELECT id, phone FROM users WHERE phone = $1', ['13800138000']);
  if (existing.rows.length > 0) {
    const ids: Record<string, string> = {};
    for (const row of existing.rows) {
      ids[row.phone] = row.id;
    }
    // 获取更多用户
    const more = await pool.query('SELECT id, phone FROM users WHERE phone IN ($1, $2)', ['13800138001', '13900139000']);
    for (const row of more.rows) {
      ids[row.phone] = row.id;
    }
    return ids;
  }

  const result = await pool.query(`
    INSERT INTO users (phone, nickname, avatar, status)
    VALUES
      ('13800138000', '张三', '', 'active'),
      ('13800138001', '李四', '', 'active'),
      ('13900139000', '王老板', '', 'active')
    RETURNING id, phone
  `);

  const ids: Record<string, string> = {};
  for (const row of result.rows) {
    ids[row.phone] = row.id;
  }
  return ids;
}

async function seedMerchants(userIds: Record<string, string>) {
  // 检查商家是否已存在
  const existing = await pool.query('SELECT id FROM merchants LIMIT 1');
  if (existing.rows.length > 0) {
    const all = await pool.query('SELECT id FROM merchants');
    return all.rows.map(r => r.id);
  }

  // 杭州真实坐标
  const merchants = [
    { name: '肯德基(西湖店)', userPhone: '13900139000', category: '美食', phone: '0571-88888001', address: '杭州市西湖区文三路138号', lat: 30.2741, lng: 120.1551, rating: 4.8, delivery_fee: 3, min_order: 20 },
    { name: '瑞幸咖啡(文三路店)', category: '美食', phone: '0571-88888002', address: '杭州市西湖区文三路398号', lat: 30.2755, lng: 120.1588, rating: 4.6, delivery_fee: 0, min_order: 15 },
    { name: '杭州小笼包(黄龙店)', category: '美食', phone: '0571-88888003', address: '杭州市西湖区曙光路122号', lat: 30.2592, lng: 120.1373, rating: 4.9, delivery_fee: 2, min_order: 10 },
    { name: '老娘舅(城西店)', category: '美食', phone: '0571-88888004', address: '杭州市西湖区丰潭路380号', lat: 30.2862, lng: 120.1206, rating: 4.5, delivery_fee: 4, min_order: 25 },
    { name: '世纪联华(文二西路店)', category: '超市便利', phone: '0571-88888005', address: '杭州市西湖区文二西路88号', lat: 30.2815, lng: 120.1122, rating: 4.3, delivery_fee: 5, min_order: 30 },
    { name: '全家便利店(翠苑店)', category: '超市便利', phone: '0571-88888006', address: '杭州市西湖区翠苑一区3号', lat: 30.2845, lng: 120.1255, rating: 4.4, delivery_fee: 0, min_order: 10 },
    { name: '盒马鲜生(城西店)', category: '生鲜果蔬', phone: '0571-88888007', address: '杭州市西湖区余杭塘路499号', lat: 30.2912, lng: 120.1155, rating: 4.5, delivery_fee: 5, min_order: 30 },
    { name: '鲜丰水果(文三路店)', category: '生鲜果蔬', phone: '0571-88888008', address: '杭州市西湖区文三路288号', lat: 30.2735, lng: 120.1568, rating: 4.7, delivery_fee: 3, min_order: 20 },
    { name: '天鹅到家(杭州站)', category: '家政保洁', phone: '0571-88888009', address: '杭州市西湖区教工路198号', lat: 30.2788, lng: 120.1422, rating: 4.6, delivery_fee: 0, min_order: 0 },
    { name: '58到家(西湖店)', category: '家政保洁', phone: '0571-88888010', address: '杭州市西湖区古翠路76号', lat: 30.2822, lng: 120.1325, rating: 4.4, delivery_fee: 0, min_order: 0 },
  ];

  const ids: string[] = [];

  for (const m of merchants) {
    const userId = m.userPhone ? userIds[m.userPhone] : null;
    const result = await pool.query(`
      INSERT INTO merchants (user_id, name, category_id, phone, address, location,
        delivery_radius, min_order_amount, delivery_fee, status, rating)
      SELECT $1, $2, c.id, $3, $4,
        ST_SetSRID(ST_MakePoint($5, $6), 4326), 3000, $7, $8, 'approved', $9
      FROM categories c WHERE c.name = $10
      RETURNING id
    `, [userId, m.name, m.phone, m.address, m.lng, m.lat, m.min_order, m.delivery_fee, m.rating, m.category]);

    ids.push(result.rows[0].id);
  }

  return ids;
}

async function seedProducts(merchantIds: string[]) {
  // 检查商品是否已存在
  const existing = await pool.query('SELECT id FROM products LIMIT 1');
  if (existing.rows.length > 0) return;

  if (merchantIds.length < 10) return;

  const products = [
    { idx: 0, name: '香辣鸡腿堡', price: 18, cat: '汉堡' },
    { idx: 0, name: '薯条(中)', price: 10, cat: '小食' },
    { idx: 0, name: '可乐(中)', price: 8, cat: '饮品' },
    { idx: 1, name: '生椰拿铁', price: 19, cat: '咖啡' },
    { idx: 1, name: '美式咖啡', price: 14, cat: '咖啡' },
    { idx: 2, name: '鲜肉小笼包', price: 16, cat: '小笼包' },
    { idx: 2, name: '蟹黄小笼包', price: 28, cat: '小笼包' },
    { idx: 3, name: '招牌牛肉饭', price: 32, cat: '套餐' },
    { idx: 4, name: '农夫山泉', price: 28, cat: '饮料' },
    { idx: 5, name: '红烧排骨便当', price: 18, cat: '便当' },
    { idx: 6, name: '进口车厘子', price: 58, cat: '水果' },
    { idx: 7, name: '海南芒果', price: 25, cat: '热带水果' },
  ];

  for (const p of products) {
    const merchantId = merchantIds[p.idx];

    const catResult = await pool.query(`
      INSERT INTO product_categories (merchant_id, name) VALUES ($1, $2) RETURNING id
    `, [merchantId, p.cat]);

    await pool.query(`
      INSERT INTO products (merchant_id, category_id, name, price, stock, sales, status)
      VALUES ($1, $2, $3, $4, -1, 500, 'active')
    `, [merchantId, catResult.rows[0].id, p.name, p.price]);
  }
}

async function seedServices() {
  const existing = await pool.query('SELECT id FROM services LIMIT 1');
  if (existing.rows.length > 0) return;

  const services = [
    { category: '保洁服务', name: '日常保洁', price: 80 },
    { category: '保洁服务', name: '深度保洁', price: 200 },
    { category: '家电维修', name: '空调维修', price: 100 },
    { category: '管道疏通', name: '下水道疏通', price: 100 },
    { category: '搬家服务', name: '小型搬家', price: 200 },
  ];

  for (const s of services) {
    await pool.query(`
      INSERT INTO services (category_id, name, price, duration, status)
      SELECT c.id, $2, $3, 60, 'active' FROM service_categories c WHERE c.name = $1
    `, [s.category, s.name, s.price]);
  }
}

async function seedOrders(userIds: Record<string, string>, merchantIds: string[]) {
  const existing = await pool.query('SELECT id FROM orders LIMIT 1');
  if (existing.rows.length > 0) return;

  if (merchantIds.length < 4) return;

  const userId = userIds['13800138000'];
  const orders = [
    { merchant: merchantIds[0], status: 'completed', amount: 45 },
    { merchant: merchantIds[1], status: 'delivering', amount: 25 },
    { merchant: merchantIds[2], status: 'pending', amount: 32 },
  ];

  for (const o of orders) {
    const orderNo = 'ORD' + Date.now() + Math.floor(Math.random() * 1000);

    await pool.query(`
      INSERT INTO orders (order_no, user_id, merchant_id, type, status,
        total_amount, delivery_fee, final_amount, delivery_address)
      VALUES ($1, $2, $3, 'delivery', $4, $5, 3, $6,
        '{"name":"张三","phone":"13800138000","address":"杭州市西湖区文三路138号"}')
    `, [orderNo, userId, o.merchant, o.status, o.amount, o.amount + 3]);
  }
}

// 执行
seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });