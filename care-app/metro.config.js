// 웹(expo start --web) 실행 시에만 네이티브 전용 모듈을 셈으로 대체한다. iOS/Android 번들은 그대로.
const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const config = getDefaultConfig(__dirname);
const WEB_SHIMS = { "@notifee/react-native": path.resolve(__dirname, "web-shims/notifee.js") };
const prevResolve = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (platform === "web" && WEB_SHIMS[moduleName]) return { type: "sourceFile", filePath: WEB_SHIMS[moduleName] };
  return prevResolve ? prevResolve(context, moduleName, platform) : context.resolveRequest(context, moduleName, platform);
};
module.exports = config;
