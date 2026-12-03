// 웹 실행 전용 셈(shim). @notifee/react-native 는 네이티브 전용이라 웹 번들에서 import 시 터진다.
// metro.config.js 가 platform === "web" 일 때만 이 파일로 바꿔치기한다. 실기기 빌드에는 영향 없음.
// 메서드 반환값은 "호출도 되고 await/.catch 도 되는" 값이어야 한다:
//  · onForegroundEvent(...) 의 반환값을 unsub() 로 호출한다.
//  · cancelAllNotifications().catch(...) 처럼 프라미스로도 쓴다.
function makeResult() {
  const fn = () => undefined;
  fn.then = (onOk) => Promise.resolve(onOk ? onOk(undefined) : undefined);
  fn.catch = () => Promise.resolve(undefined);
  fn.finally = (cb) => { try { cb && cb(); } catch {} return Promise.resolve(undefined); };
  return fn;
}
const method = () => makeResult();
const api = new Proxy({}, { get: (_t, k) => (k === "then" ? undefined : method) });
const enums = new Proxy({}, { get: (_t, k) => (k === "then" ? undefined : new Proxy({}, { get: (_e, v) => `${String(k)}.${String(v)}` })) });
module.exports = new Proxy({}, {
  get: (_t, k) => {
    if (k === "__esModule") return true;
    if (k === "default") return api;
    if (k === "then") return undefined;
    return enums[k];
  },
});
