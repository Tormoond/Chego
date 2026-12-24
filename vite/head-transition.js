// Turns on the transition between pages. It stands in the page itself, not in
// the CSS file: on a first visit the browser decides before it has read that
// file. A plugin puts it in at the end, because Vite 4 sometimes loses a
// <style> written in the HTML when it builds several pages
export default function headTransition() {
  return {
    name: 'head-transition',
    transformIndexHtml: {
      order: 'post',
      handler: () => [
        {
          tag: 'style',
          children:
            '@media (prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}',
          injectTo: 'head-prepend',
        },
      ],
    },
  };
}
