import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

jest.mock('firebase/app');
jest.mock('firebase/auth');
jest.mock('firebase/firestore');

const mockInitializeApp = initializeApp as jest.MockedFunction<typeof initializeApp>;
const mockGetAuth = getAuth as jest.MockedFunction<typeof getAuth>;
const mockGetFirestore = getFirestore as jest.MockedFunction<typeof getFirestore>;

describe('Firebase Configuration', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    process.env.REACT_APP_FIREBASE_API_KEY = 'test-api-key';
    process.env.REACT_APP_FIREBASE_AUTH_DOMAIN = 'test-project.firebaseapp.com';
    process.env.REACT_APP_FIREBASE_PROJECT_ID = 'test-project';
    process.env.REACT_APP_FIREBASE_STORAGE_BUCKET = 'test-project.appspot.com';
    process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID = 'test-sender-id';
    process.env.REACT_APP_FIREBASE_APP_ID = 'test-app-id';

    mockInitializeApp.mockReturnValue({} as any);
    mockGetAuth.mockReturnValue({} as any);
    mockGetFirestore.mockReturnValue({} as any);
  });

  test('initializes Firebase app with correct configuration', () => {
    require('../firebaseConfig');

    expect(mockInitializeApp).toHaveBeenCalledWith({
      apiKey: 'test-api-key',
      authDomain: 'test-project.firebaseapp.com',
      projectId: 'test-project',
      storageBucket: 'test-project.appspot.com',
      messagingSenderId: 'test-sender-id',
      appId: 'test-app-id'
    });
  });

  test('initializes Firebase Auth service', () => {
    require('../firebaseConfig');

    expect(mockGetAuth).toHaveBeenCalled();
  });

  test('initializes Firestore database service', () => {
    require('../firebaseConfig');

    expect(mockGetFirestore).toHaveBeenCalled();
  });

  test('exports auth and db instances', () => {
    const { auth, db } = require('../firebaseConfig');

    expect(auth).toBeDefined();
    expect(db).toBeDefined();
  });

  test('handles missing environment variables gracefully', () => {
    delete process.env.REACT_APP_FIREBASE_API_KEY;
    delete process.env.REACT_APP_FIREBASE_AUTH_DOMAIN;
    delete process.env.REACT_APP_FIREBASE_PROJECT_ID;
    delete process.env.REACT_APP_FIREBASE_STORAGE_BUCKET;
    delete process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID;
    delete process.env.REACT_APP_FIREBASE_APP_ID;

    jest.resetModules();

    require('../firebaseConfig');

    expect(mockInitializeApp).toHaveBeenCalledWith({
      apiKey: undefined,
      authDomain: undefined,
      projectId: undefined,
      storageBucket: undefined,
      messagingSenderId: undefined,
      appId: undefined
    });
  });
});