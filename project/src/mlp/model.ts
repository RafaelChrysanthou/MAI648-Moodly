import { SCHEMA, validateVector } from './features';
export interface Model { schema:string; architecture:number[]; weights:number[][][]; biases:number[][]; training:{source:string} }
export function validateModel(m:Model):void {
  if(m.schema!==SCHEMA || JSON.stringify(m.architecture)!=='[64,32,16,1]' || m.weights.length!==3 || m.biases.length!==3) throw new Error('Unsupported model schema');
  for(let l=0;l<3;l++) if(m.weights[l].length!==m.architecture[l] || m.weights[l].some(row=>row.length!==m.architecture[l+1]||row.some(v=>!Number.isFinite(v))) || m.biases[l].length!==m.architecture[l+1] || m.biases[l].some(v=>!Number.isFinite(v))) throw new Error('Invalid model parameters');
}
export function createRanker(model:Model) {
  validateModel(model);
  function predict(input:readonly number[]):number {
    validateVector(input,64); let a=[...input];
    for(let l=0;l<3;l++) { const prev=a; a=model.biases[l].map((b,j)=>{ const z=prev.reduce((sum,x,i)=>sum+x*model.weights[l][i][j],b); return l===2?1/(1+Math.exp(-z)):Math.max(0,z); }); }
    return a[0];
  }
  async function rankActivities(user:readonly number[],context:readonly number[],items:readonly {activityId:string;vector:readonly number[]}[]) {
    validateVector(user,14); validateVector(context,21);
    if(new Set(items.map(a=>a.activityId)).size!==items.length) throw new Error('Duplicate activity IDs');
    return items.map(a=>{validateVector(a.vector,29);return {activityId:a.activityId,score:predict([...user,...context,...a.vector])};}).sort((a,b)=>b.score-a.score||a.activityId.localeCompare(b.activityId));
  }
  return {predict,rankActivities};
}

