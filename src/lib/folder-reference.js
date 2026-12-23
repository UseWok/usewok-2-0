import hall from '@/../design-reference/pages/boards/boards-tag-all-folders.html?raw';
import sidebar from '@/../design-reference/pages/boards/boards.html?raw';
import selection from '@/../design-reference/pages/boards/boards-tag-all-folders-7.html?raw';
import rows from '@/../design-reference/pages/boards/boards-tag-all-folders-3.html?raw';
import menus from '@/../design-reference/pages/boards/boards-tag-all-folders-6.html?raw';
import create from '@/../design-reference/pages/boards/boards-2.html?raw';
import move from '@/../design-reference/pages/boards/boards-tag-all-folders-2.html?raw';
import detail from '@/../design-reference/pages/board/board-detail-5.html?raw';
import share from '@/../design-reference/pages/board/board-detail-6.html?raw';

// Extract only the named controls, never a page, account panel or captured scripts.
function fragment(source,key) {
  const at=source.indexOf(`data-testid="${key}"`);
  if(at<0)return '';
  const start=source.lastIndexOf('<',at),tag=source.slice(start+1).split(' ',1)[0];
  const tags=new RegExp(`</?${tag}(?=[ >])`,'g');tags.lastIndex=start;
  let depth=0,match;
  while((match=tags.exec(source))){
    depth+=match[0][1]==='/'?-1:1;
    if(!depth)return source.slice(start,source.indexOf('>',match.index)+1)
      .replace(/\s(?:href|src|id|aria-controls|data-popup-open|data-pressed|value)=(?:"[^"]*"|[^\s>]+)/gi,'')
      .replace(/\sdata-(popup-open|pressed)(?=[\s>])/g,'').replace(/<input\b[^>]*type=checkbox[^>]*>/g,'')
      .replace(/>Private</g,'>Workspace<').replace(/>Likes</g,'>Folder<').replace(/>n</g,'>Folder<');
  }
  return '';
}
const parts={header:[hall,'boards listing header'],sidebarActions:[sidebar,'boards sidebar row actions'],sidebarAdd:[sidebar,'boards sidebar section folders add'],rail:[hall,'boards sidebar collapsed rail'],reopen:[hall,'boards sidebar collapse toggle'],selection:[selection,'card selection action bar'],card:[hall,'board card'],row:[rows,'board list row'],create:[create,'create board dialog'],move:[move,'reparent board panel'],title:[detail,'board detail title'],sub:[detail,'sub board card new'],copy:[share,'board share copy link']};
for(const action of ['open','open new tab','favorite','edit','new sub-folder','duplicate','move','copy link','archive','delete','access'])parts[action]=[menus,'board '+(['copy link','archive','delete','access'].includes(action)?'context ':'menu ')+action];
export const folderReference=Object.entries(parts).map(([key,args])=>`<template data-uw-folder="${key}">${fragment(...args)}</template>`).join('');