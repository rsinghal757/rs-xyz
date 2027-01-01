// Stable puzzle ids are independent of the campaign's displayed order.
// Saved completions, replay traces and engine indices keep their original ids.
export const order=Object.freeze([...Array.from({length:40},(_,i)=>i+11),...Array.from({length:10},(_,i)=>i+1)]);
export const firstLevel=order[0],lastLevel=order.at(-1);
export const levelNumber=id=>order.indexOf(id)+1;
export const idAtNumber=n=>Number.isInteger(n)&&n>=1&&n<=order.length?order[n-1]:null;
export const nextLevelId=id=>order[order.indexOf(id)+1]??null;
export const chapterSizes=Object.freeze([20,10,10,10]);
export const nextChapterLabel=id=>({30:'Begin Chapter II',40:'Begin Chapter III',50:'Begin Chapter IV'})[id]||'Next level';
