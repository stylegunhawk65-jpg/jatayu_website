// Custom ESM-native shim for react-is to fix CommonJS/ESM interop issues in production bundlers
export function isFragment(object) {
  return (
    object &&
    typeof object === 'object' &&
    object.type === Symbol.for('react.fragment')
  );
}

export function isElement(object) {
  return (
    object &&
    typeof object === 'object' &&
    (object.$$typeof === Symbol.for('react.element') ||
     object.$$typeof === Symbol.for('react.transitional.element'))
  );
}

export function isValidElementType(type) {
  return (
    typeof type === 'string' ||
    typeof type === 'function' ||
    type === Symbol.for('react.fragment')
  );
}

export function isContextConsumer() { return false; }
export function isContextProvider() { return false; }
export function isForwardRef() { return false; }
export function isLazy() { return false; }
export function isMemo() { return false; }
export function isPortal() { return false; }
export function isProfiler() { return false; }
export function isStrictMode() { return false; }
export function isSuspense() { return false; }
export function isSuspenseList() { return false; }
