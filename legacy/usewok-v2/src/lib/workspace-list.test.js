import { test, expect } from 'bun:test';
import { MAX_WEBSITES, ownedWebsiteList } from './workspace-list.js';
test('every pack includes three websites total, not three extras', () => {
  expect(MAX_WEBSITES).toBe(3);
  const list = ownedWebsiteList([{id:'paid',status:'paid',organizations:{website_url:'https://acme.com'}}], {brand_url:'https://www.acme.com'}, [{id:'two',brand_url:'https://two.com'}, {id:'three',brand_url:'https://three.com'}]);
  expect(list).toHaveLength(3);
  expect(list.length < MAX_WEBSITES).toBe(false);
});
test('switching free websites keeps the original and selected site listed once each', () => {
  const list = ownedWebsiteList([], {brand_name:'Second',brand_url:'https://second.com',answers:{free_site_id:'second'}}, [{id:'first',brand_name:'First',brand_url:'https://first.com'}, {id:'second',brand_name:'Second',brand_url:'https://second.com'}]);
  expect(list.map(w => w.id)).toEqual(['free','free:first']);
});