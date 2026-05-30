// Custom ESM-native shim for es-toolkit/compat/get to fix CommonJS/ESM name shadowing in production bundles
export default function get(object, path, defaultValue) {
  if (object == null) return defaultValue;
  
  let keys = [];
  if (Array.isArray(path)) {
    keys = path;
  } else if (typeof path === 'string') {
    keys = path.replace(/\[(\w+)\]/g, '.$1').replace(/^\./, '').split('.');
  } else {
    keys = [path];
  }

  let current = object;
  for (const key of keys) {
    if (current == null) return defaultValue;
    current = current[key];
  }
  return current === undefined ? defaultValue : current;
}
