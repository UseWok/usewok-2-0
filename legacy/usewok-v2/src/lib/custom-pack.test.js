import {test,expect} from "bun:test";
import {validCustomQuantities} from "../../supabase/functions/_shared/custom-pack.js";
test("invitation custom quantities support exact article, post and placement counts",()=>{
 expect(validCustomQuantities({editorial_article:12,linkedin_post:6,x_post:6,directory:30,youtube_video:0})).toBe(true);
});
test("custom quantities reject unknown types, fractions and out-of-bound quantities",()=>{
 for(const input of [null,[],{admin:1},{seo_article:-1},{seo_article:1.5},{seo_article:1001},{seo_article:"12"}])expect(validCustomQuantities(input)).toBe(false);
});