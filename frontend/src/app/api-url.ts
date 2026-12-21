import { Capacitor } from '@capacitor/core';

const apiHost = Capacitor.getPlatform() === 'android' ? '10.0.2.2' : window.location.hostname;

export const apiUrl = `http://${apiHost}:3000/api`;
