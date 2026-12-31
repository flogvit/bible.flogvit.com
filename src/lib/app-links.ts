// Which addresses open in the app where it is installed (#578, flogvit/flogvit-com-bibel-app#73):
// those of rooms, and no others. A link to a chapter stays in the browser it was pressed in.

export const APPLE_APP_LINKS = {
  applinks: {
    details: [{ appIDs: ['KN59L5AK32.com.flogvit.bible'], components: [{ '/': '/skjerm/*' }, { '/': '/??/skjerm/*' }] }],
  },
};

/** The certificate is the one Play signs with (Play Console → App signing → Digital Asset Links JSON). Which addresses it is about stands in the manifest of the app. */
export const ANDROID_APP_LINKS = [
  {
    relation: ['delegate_permission/common.handle_all_urls'],
    target: {
      namespace: 'android_app',
      package_name: 'com.flogvit.bible',
      sha256_cert_fingerprints: ['B4:C3:0B:96:CC:8B:D8:CA:0F:F5:F7:11:6F:54:94:6A:36:8C:73:93:F2:4D:D7:5B:B1:B5:55:6F:22:63:52:17'],
    },
  },
];
