import { describe, expect, test } from 'bun:test';
import { startedDeliveries, studioActivity, studioCsv, studioDeliveries , deliveredTitle } from './studio-deliveries';
describe('real unified studio work',()=>{
  test('includes articles, posts and deduplicated directories, never hidden extras',()=>{
    const dirs=[{id:'d1',title:'Directory A',status:'submitted',completed_at:'2026-11-05',resource_snapshot:{name:'Directory A',type:'directory'}},{id:'d2',title:'Directory A',status:'scheduled',resource_snapshot:{name:'Directory A',type:'directory'}}];
    const rows=[{id:'a',category:'article',type:'aeo_article',status:'published',public_url:'https://example.com/article',published_at:'2026-11-04'}, {id:'p',category:'social',type:'linkedin_post',status:'submitted',updated_at:'2026-11-05'}, {id:'v',category:'social',type:'youtube_video',status:'published'}, {id:'hidden',category:'article',type:'aeo_article',status:'published',customer_visible:false}];
    const work=studioDeliveries(dirs,rows);expect(work.map(item=>item.category).sort()).toEqual(['articles','directories','posts']);expect(work.find(item=>item.id==='a').url).toBe('https://example.com/article');
  });
  test('activity counts only actual completion dates and stops today',()=>{
    const work=studioDeliveries([], [{id:'a',type:'aeo_article',status:'published',published_at:'2026-11-04T12:00:00Z'}, {id:'p',type:'linkedin_post',status:'scheduled',planned_at:'2026-11-05'}, {id:'future',type:'aeo_article',status:'published',published_at:'2026-11-08'}]);
    const now=Date.parse('2026-11-06T12:00:00Z');const data=studioActivity(work,{start:Date.parse('2026-11-03'),end:Date.parse('2026-11-10')},now);
    expect(data[0].articles).toBe(0);expect(data.at(-1).articles).toBe(1);expect(data.at(-1).posts).toBe(0);expect(data.at(-1).time).toBe(now);
    expect(studioActivity([],{start:now-86400000,end:now},now).at(-1).directories).toBe(0);
  });
  test('editorial SEO/AEO deliveries remain articles alongside social and directories',()=>{
    const rows=[{id:'seo',category:'aeo_seo',type:'seo_article',status:'published',published_at:'2026-11-06'},{id:'aeo',category:'aeo_seo',type:'aeo_article',status:'published',published_at:'2026-11-06'}];
    expect(studioDeliveries([],rows).map(item=>item.category)).toEqual(['articles','articles']);
  });
});describe('Brand Studio starts empty for a new workspace',()=>{
  test('planned slots without content are hidden; started or written work stays',()=>{
    const items=[{id:'d1',status:'scheduled',resource_snapshot:{name:'Directory A',type:'directory'}},{id:'d2',status:'submitted',completed_at:'2026-11-05',resource_snapshot:{name:'Directory B',type:'directory'}}];
    const rows=[{id:'a1',type:'aeo_article',status:'planned'},{id:'a2',type:'aeo_article',status:'scheduled',content:'## Ready text'},{id:'p1',type:'linkedin_post',status:'in_progress',phase:'drafting'}];
    expect(startedDeliveries(studioDeliveries(items,rows)).map(w=>w.id).sort()).toEqual(['a2','d2','p1']);
    expect(startedDeliveries(studioDeliveries([{id:'n',status:'scheduled',resource_snapshot:{type:'directory'}}],[{id:'x',type:'aeo_article',status:'planned'},{id:'y',type:'x_post',status:'planned'}]))).toEqual([]);
  });
  test('export writes Title, Status, Date, URL and escapes commas and quotes',()=>{
    expect(studioCsv([{title:'Hello, "world"',status:'Live',date:'2026-11-04T10:00:00Z',url:'https://a.com/x'}])).toBe('Title,Status,Date,URL\n"Hello, ""world""",Live,2026-11-04,https://a.com/x');
  });
});

test('delivered rows with slot labels show their real headline', () => {
  expect(deliveredTitle('Seo Article 7', '# Notion vs Online Notepad: When to Choose\n\nBody')).toBe('Notion vs Online Notepad: When to Choose');
  expect(deliveredTitle('Social Post 7', 'A due date can be enough structure for a small task. Online Notepad : https://x.y')).toBe('A due date can be enough structure for a small task.');
  expect(deliveredTitle('Google Keep vs Notepad', '# Other')).toBe('Google Keep vs Notepad');
});
