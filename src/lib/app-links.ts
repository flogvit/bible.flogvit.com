// Which addresses open in the app where it is installed (#578, flogvit/flogvit-com-bibel-app#73):
// those of rooms, and no others. A link to a chapter stays in the browser it was pressed in.

export const APPLE_APP_LINKS = {
  applinks: {
    details: [{ appIDs: ['KN59L5AK32.com.flogvit.bible'], components: [{ '/': '/rom/*' }, { '/': '/??/rom/*' }] }],
  },
};
