import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);

    const page = await base44.asServiceRole.entities.Order.list('-created_date', 1000);
    const orders = Array.isArray(page) ? page : (page?.items || []);

    const counts = {};
    for (const order of orders) {
      if (!order || order.status === 'cancelado') continue;
      const items = Array.isArray(order.items) ? order.items : [];
      for (const item of items) {
        const productId = item?.product_id;
        if (!productId) continue;
        const qty = Number(item.quantity) || 1;
        counts[productId] = (counts[productId] || 0) + qty;
      }
    }

    const ranking = Object.entries(counts)
      .map(([product_id, count]) => ({ product_id, count }))
      .sort((a, b) => b.count - a.count);

    return Response.json({ ranking });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}