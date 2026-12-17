export type ApiDocVersionKey = 'current' | 'v3.8.0';

export type ApiDocPair = {
  controllerRoute: string;
  edgeletRoute: string;
  controllerLabel: string;
  edgeletLabel: string;
};

export const API_DOC_PAIRS: Record<ApiDocVersionKey, ApiDocPair> = {
  current: {
    controllerRoute: '/api/controller',
    edgeletRoute: '/api/edgelet',
    controllerLabel: 'Controller API',
    edgeletLabel: 'Edgelet API',
  },
  'v3.8.0': {
    // Frozen archive pages (D8.1b): load them from the server, not the app router.
    controllerRoute: 'pathname:///api/v3.8.0/controller',
    edgeletRoute: 'pathname:///api/v1.0.0/edgelet',
    controllerLabel: 'Controller API (v3.8.0)',
    edgeletLabel: 'Edgelet API (v1.0.0)',
  },
};

export function resolveApiDocPair(versionName: string | undefined): ApiDocPair {
  if (versionName === 'v3.8.0') {
    return API_DOC_PAIRS['v3.8.0'];
  }
  return API_DOC_PAIRS.current;
}
