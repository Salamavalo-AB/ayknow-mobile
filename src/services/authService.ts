import auth from '@react-native-firebase/auth';

let currentUid: string | null = null;

export const initAuth = async (): Promise<string> => {
  const userCredential = await auth().signInAnonymously();
  currentUid = userCredential.user.uid;
  console.log('[authService] Anonymous auth UID:', currentUid);
  return currentUid;
};

export const getCurrentUid = (): string | null => currentUid;

export const onAuthStateChanged = (
  callback: (uid: string | null) => void
) => {
  return auth().onAuthStateChanged((user) => {
    currentUid = user?.uid ?? null;
    callback(currentUid);
  });
};
