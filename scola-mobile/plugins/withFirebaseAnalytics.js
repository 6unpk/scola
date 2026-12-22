const { withAppDelegate, withPodfile } = require('expo/config-plugins');

const insertOnce = (source, anchor, addition, before = false) => {
  if (source.includes(addition.trim())) return source;
  if (!source.includes(anchor)) throw new Error(`withFirebaseAnalytics: "${anchor.trim()}" not found`);
  return source.replace(anchor, before ? addition + anchor : anchor + addition);
};

module.exports = (config) => {
  config = withPodfile(config, (mod) => {
    mod.modResults.contents = insertOnce(
      mod.modResults.contents,
      '  use_expo_modules!\n',
      "  pod 'Firebase/Analytics'\n  pod 'GoogleUtilities', :modular_headers => true\n",
    );
    return mod;
  });
  return withAppDelegate(config, (mod) => {
    let contents = insertOnce(mod.modResults.contents, 'import React\n', 'import Firebase\n');
    contents = insertOnce(contents, '    let delegate = ReactNativeDelegate()\n', '    FirebaseApp.configure()\n', true);
    mod.modResults.contents = contents;
    return mod;
  });
};
