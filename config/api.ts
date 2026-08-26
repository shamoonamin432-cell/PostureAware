import Constants from 'expo-constants';

const LOCAL_NETWORK_IP = '192.168.1.174';

const resolveApiHost = () => {
  const hostUri =
    Constants.expoConfig?.hostUri ||
    (Constants as any).manifest?.debuggerHost ||
    (Constants as any).manifest2?.extra?.expoClient?.hostUri;

  if (hostUri && typeof hostUri === 'string') {
    return hostUri.split(':')[0];
  }

  return LOCAL_NETWORK_IP;
};

const API_HOST = resolveApiHost();

export const API_URL = `http://${API_HOST}:5000/api`;
export const API_BASE_URL = API_URL;

export const TOKEN_KEY = 'authToken';

export const USER_ROLE_KEY = 'userRole';
export const USER_ID_KEY = 'userId';
export const USER_NAME_KEY = 'userName';
