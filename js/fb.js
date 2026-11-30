// Firebase 연결 (웹 설정값은 공개용 값이며, 데이터 보호는 Firestore 보안 규칙이 담당합니다)
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {
  getAuth, signInAnonymously, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signOut
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {
  getFirestore, doc, getDoc, setDoc, deleteDoc, onSnapshot, collection, query, where, getDocs, writeBatch, serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

const firebaseConfig = {
  apiKey: 'AIzaSyCBqmnY5j9psW1CCwq-8lCGYLWaBLYhjGY',
  authDomain: 'martus-awards.firebaseapp.com',
  projectId: 'martus-awards',
  storageBucket: 'martus-awards.firebasestorage.app',
  messagingSenderId: '1074523984669',
  appId: '1:1074523984669:web:8ab2589e51a354d70787f4'
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// 로그인 상태가 확정될 때까지 기다린 뒤, 없으면 익명 로그인
export function ensureAnon() {
  return new Promise((resolve, reject) => {
    const off = onAuthStateChanged(auth, async user => {
      off();
      try { resolve(user || (await signInAnonymously(auth)).user); } catch (e) { reject(e); }
    }, reject);
  });
}

export function watchUser(cb) { return onAuthStateChanged(auth, cb); }
export function googleSignIn() { return signInWithPopup(auth, new GoogleAuthProvider()); }
export function logout() { return signOut(auth); }

export const stateRef = () => doc(db, 'live', 'state');
export function setState(patch) { return setDoc(stateRef(), patch, { merge: true }); }

export {
  doc, getDoc, setDoc, deleteDoc, onSnapshot, collection, query, where, getDocs, writeBatch, serverTimestamp
};
