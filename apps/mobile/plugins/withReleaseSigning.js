const { withAppBuildGradle } = require('@expo/config-plugins');

/**
 * Reproducibly injects release signing config reading ONLY from external
 * environment variable TIGOMARA_KEYSTORE_PROPERTIES (NEVER committed in repo!).
 */
module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (mod) => {
    let src = mod.modResults.contents;
    if (src.includes('tigomaraSigningProps')) return mod;

    const propsSnippet = `
def tigomaraSigningProps = new Properties()
def tigomaraSigningFile = System.getenv("TIGOMARA_KEYSTORE_PROPERTIES")
def hasTigomaraSigning = tigomaraSigningFile != null && file(tigomaraSigningFile).exists()
if (hasTigomaraSigning) {
    file(tigomaraSigningFile).withInputStream { tigomaraSigningProps.load(it) }
}
`;
    src = propsSnippet + '\n' + src;

    const releaseSigningBlock = `
        release {
            if (hasTigomaraSigning) {
                storeFile file(tigomaraSigningProps['storeFile'])
                storePassword tigomaraSigningProps['storePassword']
                keyAlias tigomaraSigningProps['keyAlias']
                keyPassword tigomaraSigningProps['keyPassword']
                enableV1Signing true
                enableV2Signing true
                enableV3Signing true
            }
        }
`;
    if (src.includes('signingConfigs {')) {
      src = src.replace(/signingConfigs\s*\{/, `signingConfigs {\n${releaseSigningBlock}`);
    }

    // Point release buildType to signingConfigs.release when keystore properties exist
    src = src.replace(
      /(release\s*\{[^}]*?)signingConfig\s+signingConfigs\.debug/,
      `$1signingConfig hasTigomaraSigning ? signingConfigs.release : signingConfigs.debug`
    );

    if (!src.includes('dependenciesInfo {')) {
      src = src.replace(
        /android\s*\{/,
        `android {\n    dependenciesInfo {\n        includeInApk = false\n        includeInBundle = false\n    }`
      );
    }

    mod.modResults.contents = src;
    return mod;
  });
};
