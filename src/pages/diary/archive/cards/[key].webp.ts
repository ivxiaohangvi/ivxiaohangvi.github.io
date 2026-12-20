import type { APIRoute } from 'astro';
import { getPlans } from '../../../../lib/month-post';
import { postcardImage } from '../../../../lib/month-post/paint.js';

export async function getStaticPaths() {
  return (await getPlans()).map((plan) => ({ params: { key: plan.key }, props: { plan } }));
}

export const GET: APIRoute = ({ props }) =>
  new Response(new Uint8Array(postcardImage(props.plan)), {
    headers: { 'Content-Type': 'image/webp' },
  });
