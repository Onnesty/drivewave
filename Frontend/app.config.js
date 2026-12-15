const variants = {
  development: {
    name: "DriveWave Dev",
    androidPackage: "com.onnesty.drivewave.dev",
    iosBundleId: "com.onnesty.drivewave.dev",
  },
  preview: {
    name: "DriveWave Preview",
    androidPackage: "com.onnesty.drivewave.preview",
    iosBundleId: "com.onnesty.drivewave.preview",
  },
  production: {
    name: "DriveWave",
    androidPackage: "com.onnesty.drivewave",
    iosBundleId: "com.onnesty.drivewave",
  },
};

export default ({ config }) => {
  const variant = variants[process.env.EAS_BUILD_PROFILE] ?? variants.development;

  return {
    ...config,
    name: variant.name,
    android: {
      ...config.android,
      package: variant.androidPackage,
    },
    ios: {
      ...config.ios,
      bundleIdentifier: variant.iosBundleId,
    },
  };
};