import { datasets } from '../../data/findings.js';

export function getStaticPaths() {
  return datasets.map(({key,content})=>({params:{key},props:{content}}));
}
export const GET = ({props}) => new Response(props.content, {
  headers: {'Content-Type':'text/csv; charset=utf-8'},
});
