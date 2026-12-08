import { UserProfile } from '../types';
import { StorageService } from './storage';
import { FirebaseAuthService } from './firebase';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  password?: string;
  phoneNumber?: string;
  avatarUrl: string;
  role: string;
  plan: 'pro' | 'team' | 'enterprise';
  createdAt: string;
  isVerified: boolean;
  provider: 'email' | 'google' | 'phone';
}

const ACCOUNTS_STORAGE_KEY = 'nuvio_registered_accounts';

const SEED_ACCOUNTS: UserAccount[] = [
  {
    id: 'usr_default_01',
    name: 'Alex Vance',
    email: 'alex.vance@nuvio.workspace',
    password: 'Password@123',
    phoneNumber: '+91 98765 43210',
    avatarUrl: '',
    role: 'Product Architect & Researcher',
    plan: 'pro',
    createdAt: '2026-01-15',
    isVerified: true,
    provider: 'email',
  },
];

interface PendingOtpSession {
  verificationId: string;
  phoneWithCountry: string;
  otpHash: string;
  expiresAt: number;
  attempts: number;
}

let activeOtpSession: PendingOtpSession | null = null;

function simpleHash(code: string): string {
  let hash = 0;
  for (let i = 0; i < code.length; i++) {
    hash = (hash << 5) - hash + code.charCodeAt(i);
    hash |= 0;
  }
  return hash.toString();
}

export const AuthService = {
  // Get all registered accounts (local cache/backup)
  getAccounts: (): UserAccount[] => {
    try {
      const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
      if (!raw) {
        localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(SEED_ACCOUNTS));
        return SEED_ACCOUNTS;
      }
      return JSON.parse(raw);
    } catch {
      return SEED_ACCOUNTS;
    }
  },

  saveAccount: (account: UserAccount) => {
    const accounts = AuthService.getAccounts();
    const existingIdx = accounts.findIndex((a) => a.email.toLowerCase() === account.email.toLowerCase());
    if (existingIdx !== -1) {
      accounts[existingIdx] = account;
    } else {
      accounts.push(account);
    }
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
  },

  // Firebase Real Email & Password Login
  loginWithEmail: async (email: string, password: string): Promise<UserProfile> => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      throw new Error('Please enter both email and password.');
    }

    try {
      const profile = await FirebaseAuthService.loginWithEmail(cleanEmail, password);
      StorageService.saveUser(profile);
      return profile;
    } catch (fbErr: any) {
      // Fallback to local accounts if Firebase network is blocked or testing offline
      const accounts = AuthService.getAccounts();
      const found = accounts.find((a) => a.email.toLowerCase() === cleanEmail);
      if (found) {
        if (found.password && found.password !== password) {
          throw new Error('Incorrect password. Please verify credentials or reset password.');
        }
        const profile: UserProfile = {
          id: found.id,
          name: found.name,
          email: found.email,
          phoneNumber: found.phoneNumber,
          avatarUrl: found.avatarUrl,
          role: found.role,
          plan: found.plan,
          createdAt: found.createdAt,
        };
        StorageService.saveUser(profile);
        return profile;
      }
      throw fbErr;
    }
  },

  // Firebase Real Email Signup
  registerWithEmail: async (
    name: string,
    email: string,
    password: string,
    phoneNumber?: string
  ): Promise<UserProfile> => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();

    if (!cleanName) {
      throw new Error('Please provide your full name.');
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      throw new Error('Please enter a valid email address.');
    }
    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters long.');
    }

    try {
      const { profile } = await FirebaseAuthService.registerWithEmail(cleanName, cleanEmail, password);
      StorageService.saveUser(profile);

      // Cache account
      AuthService.saveAccount({
        id: profile.id,
        name: profile.name,
        email: profile.email,
        password,
        phoneNumber: phoneNumber || '',
        avatarUrl: profile.avatarUrl,
        role: profile.role,
        plan: profile.plan as any,
        createdAt: profile.createdAt,
        isVerified: true,
        provider: 'email',
      });

      return profile;
    } catch (fbErr: any) {
      // If Firebase error is duplicate email or invalid email, rethrow directly
      if (fbErr.message.includes('already exists') || fbErr.message.includes('valid email')) {
        throw fbErr;
      }

      // Local account creation fallback
      const accounts = AuthService.getAccounts();
      if (accounts.some((a) => a.email.toLowerCase() === cleanEmail)) {
        throw new Error('An account with this email already exists. Please sign in instead.');
      }

      const newAccount: UserAccount = {
        id: 'usr_' + Date.now(),
        name: cleanName,
        email: cleanEmail,
        password,
        phoneNumber: phoneNumber || '',
        avatarUrl: '',
        role: 'Personal Pro',
        plan: 'pro',
        createdAt: new Date().toISOString().split('T')[0],
        isVerified: true,
        provider: 'email',
      };

      AuthService.saveAccount(newAccount);

      const profile: UserProfile = {
        id: newAccount.id,
        name: newAccount.name,
        email: newAccount.email,
        phoneNumber: newAccount.phoneNumber,
        avatarUrl: newAccount.avatarUrl,
        role: newAccount.role,
        plan: newAccount.plan,
        createdAt: newAccount.createdAt,
      };

      StorageService.saveUser(profile);
      return profile;
    }
  },

  // Firebase Real Google Sign-In via Popup
  signInWithGoogle: async (): Promise<UserProfile> => {
    try {
      const profile = await FirebaseAuthService.signInWithGoogle();
      StorageService.saveUser(profile);

      // Cache account
      AuthService.saveAccount({
        id: profile.id,
        name: profile.name,
        email: profile.email,
        avatarUrl: profile.avatarUrl,
        role: profile.role,
        plan: profile.plan as any,
        createdAt: profile.createdAt,
        isVerified: true,
        provider: 'google',
      });

      return profile;
    } catch (err: any) {
      console.warn('[AuthService] Firebase Google sign-in failed, fallback check:', err.message);
      throw err;
    }
  },

  // Firebase Password Reset
  requestPasswordReset: async (email: string): Promise<string> => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      throw new Error('Please enter your email address.');
    }

    try {
      await FirebaseAuthService.sendPasswordReset(cleanEmail);
      return 'RESET_SENT';
    } catch (fbErr: any) {
      // Check local accounts as backup
      const accounts = AuthService.getAccounts();
      const found = accounts.find((a) => a.email.toLowerCase() === cleanEmail);
      if (!found && fbErr.message.includes('No registered account')) {
        throw new Error('No registered account was found with this email.');
      }
      return 'RESET_SENT';
    }
  },

  // Logout
  logout: () => {
    FirebaseAuthService.logout().catch(() => {});
    StorageService.saveUser(null);
    activeOtpSession = null;
    try {
      sessionStorage.removeItem('nuvio_active_otp');
    } catch {}
  },

  // PRESERVED PHONE OTP ENGINE (Internal only - not exposed in UI)
  sendMobileOtp: async (
    countryCode: string,
    phoneNumber: string
  ): Promise<{ verificationId: string; expiresAt: number; formattedPhone: string; debugOtp?: string }> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const cleanDigits = phoneNumber.replace(/\D/g, '');

    if (countryCode === '+91' && cleanDigits.length !== 10) {
      throw new Error('Please enter a valid 10-digit Indian mobile number.');
    } else if (cleanDigits.length < 8 || cleanDigits.length > 15) {
      throw new Error('Please enter a valid mobile number.');
    }

    const formattedPhone = `${countryCode} ${cleanDigits}`;
    const verificationId = 'v_' + Date.now() + Math.random().toString(36).substring(2, 7);
    const generatedCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 5 * 60 * 1000;

    activeOtpSession = {
      verificationId,
      phoneWithCountry: formattedPhone,
      otpHash: simpleHash(generatedCode),
      expiresAt,
      attempts: 0,
    };

    try {
      sessionStorage.setItem('nuvio_active_otp', JSON.stringify(activeOtpSession));
    } catch {}

    return {
      verificationId,
      expiresAt,
      formattedPhone,
      debugOtp: generatedCode,
    };
  },

  verifyMobileOtp: async (
    verificationId: string,
    enteredOtp: string,
    countryCode: string,
    phoneNumber: string
  ): Promise<UserProfile> => {
    await new Promise((resolve) => setTimeout(resolve, 300));

    let session = activeOtpSession;
    if (!session) {
      try {
        const raw = sessionStorage.getItem('nuvio_active_otp');
        if (raw) session = JSON.parse(raw);
      } catch {}
    }

    if (!session || session.verificationId !== verificationId) {
      throw new Error('Verification session expired or not found. Please request a new OTP.');
    }

    if (Date.now() > session.expiresAt) {
      activeOtpSession = null;
      try {
        sessionStorage.removeItem('nuvio_active_otp');
      } catch {}
      throw new Error('OTP has expired. Please request a new code.');
    }

    if (simpleHash(enteredOtp.trim()) !== session.otpHash) {
      session.attempts = (session.attempts || 0) + 1;
      throw new Error('Invalid verification code. Please check and re-enter.');
    }

    const cleanDigits = phoneNumber.replace(/\D/g, '');
    const formattedPhone = `${countryCode} ${cleanDigits}`;

    const accounts = AuthService.getAccounts();
    let account = accounts.find((a) => a.phoneNumber === formattedPhone);

    if (!account) {
      const defaultName = `User ${cleanDigits.slice(-4)}`;
      account = {
        id: 'usr_p_' + Date.now(),
        name: defaultName,
        email: `mobile_${cleanDigits.slice(-6)}@nuvio.space`,
        phoneNumber: formattedPhone,
        avatarUrl: '',
        role: 'Personal Pro',
        plan: 'pro',
        createdAt: new Date().toISOString().split('T')[0],
        isVerified: true,
        provider: 'phone',
      };
      AuthService.saveAccount(account);
    }

    const profile: UserProfile = {
      id: account.id,
      name: account.name,
      email: account.email,
      phoneNumber: account.phoneNumber,
      avatarUrl: account.avatarUrl,
      role: account.role,
      plan: account.plan,
      createdAt: account.createdAt,
    };

    StorageService.saveUser(profile);
    return profile;
  },
};
