import { languages, route } from '../data/site.js';
import { feed } from '../data/feeds.js';

export function getStaticPaths() {
  return languages.map(lang => ({
    params: { locale: route(lang).slice(1) + 'rss' }, props: { lang },
  }));
}
export const GET = ({props}) => feed(props.lang, false);
