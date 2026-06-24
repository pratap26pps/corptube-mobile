import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import * as authService from "@/services/auth.service";
import type { AuthUser } from "@/types/api";
import type { GoogleSignupPayload, SignupPayload } from "@/types/auth";
import { clearAuthToken } from "@/utils/secureStorage";

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  fieldErrors: Record<string, string>;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  fieldErrors: {},
};

export const fetchCurrentUser = createAsyncThunk(
  "auth/fetchCurrentUser",
  async (_, { rejectWithValue }) => {
    try {
      return await authService.fetchMe();
    } catch (err) {
      return rejectWithValue(
        err instanceof Error ? err.message : "Failed to fetch user"
      );
    }
  }
);

export const loginUser = createAsyncThunk(
  "auth/login",
  async (
    credentials: { userId: string; password: string },
    { rejectWithValue }
  ) => {
    try {
      return await authService.login(credentials);
    } catch (err) {
      return rejectWithValue(
        err instanceof Error ? err.message : "Login failed"
      );
    }
  }
);

export const sendSignupOtp = createAsyncThunk(
  "auth/sendSignupOtp",
  async (payload: SignupPayload, { rejectWithValue }) => {
    try {
      await authService.sendSignupOtp(payload);
      return payload;
    } catch (err) {
      return rejectWithValue(
        err instanceof Error ? err.message : "Registration failed"
      );
    }
  }
);

export const verifySignupOtp = createAsyncThunk(
  "auth/verifySignupOtp",
  async (
    payload: SignupPayload & { code: string },
    { rejectWithValue }
  ) => {
    try {
      return await authService.verifySignupOtp(payload);
    } catch (err) {
      return rejectWithValue(
        err instanceof Error ? err.message : "OTP verification failed"
      );
    }
  }
);

export const resendSignupOtp = createAsyncThunk(
  "auth/resendSignupOtp",
  async (payload: SignupPayload, { rejectWithValue }) => {
    try {
      await authService.resendSignupOtp(payload);
      return true;
    } catch (err) {
      return rejectWithValue(
        err instanceof Error ? err.message : "Failed to resend OTP"
      );
    }
  }
);

export const requestPasswordReset = createAsyncThunk(
  "auth/requestPasswordReset",
  async (email: string, { rejectWithValue }) => {
    try {
      await authService.requestPasswordReset(email);
      return true;
    } catch (err) {
      return rejectWithValue(
        err instanceof Error ? err.message : "Failed to send reset link"
      );
    }
  }
);

export const resetPassword = createAsyncThunk(
  "auth/resetPassword",
  async (
    payload: { token: string; email: string; password: string },
    { rejectWithValue }
  ) => {
    try {
      await authService.resetPassword(payload);
      return true;
    } catch (err) {
      return rejectWithValue(
        err instanceof Error ? err.message : "Failed to reset password"
      );
    }
  }
);

export const logoutUser = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      await authService.logout();
      return true;
    } catch (err) {
      await clearAuthToken();
      return rejectWithValue(
        err instanceof Error ? err.message : "Logout failed"
      );
    }
  }
);

export const completeGoogleSignup = createAsyncThunk(
  "auth/completeGoogleSignup",
  async (payload: GoogleSignupPayload, { rejectWithValue }) => {
    try {
      return await authService.completeGoogleSignup(payload);
    } catch (err) {
      return rejectWithValue(
        err instanceof Error ? err.message : "Google signup failed"
      );
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<AuthUser | null>) {
      state.user = action.payload;
      state.isAuthenticated = !!action.payload;
    },
    clearAuth(state) {
      state.user = null;
      state.isAuthenticated = false;
      state.error = null;
      state.fieldErrors = {};
    },
    clearAuthErrors(state) {
      state.error = null;
      state.fieldErrors = {};
    },
    setFieldErrors(state, action: PayloadAction<Record<string, string>>) {
      state.fieldErrors = action.payload;
    },
  },
  extraReducers: (builder) => {
    const pending = (state: AuthState) => {
      state.isLoading = true;
      state.error = null;
    };
    const rejected = (state: AuthState, action: { payload: unknown }) => {
      state.isLoading = false;
      state.error = (action.payload as string) ?? "Something went wrong";
    };

    builder
      .addCase(fetchCurrentUser.pending, pending)
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(fetchCurrentUser.rejected, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = false;
        state.user = null;
        state.error = action.payload as string;
      })
      .addCase(loginUser.pending, pending)
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(loginUser.rejected, rejected)
      .addCase(sendSignupOtp.pending, pending)
      .addCase(sendSignupOtp.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(sendSignupOtp.rejected, rejected)
      .addCase(verifySignupOtp.pending, pending)
      .addCase(verifySignupOtp.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(verifySignupOtp.rejected, rejected)
      .addCase(resendSignupOtp.pending, pending)
      .addCase(resendSignupOtp.fulfilled, (state) => {
        state.isLoading = false;
        state.error = null;
      })
      .addCase(resendSignupOtp.rejected, rejected)
      .addCase(requestPasswordReset.pending, pending)
      .addCase(requestPasswordReset.fulfilled, (state) => {
        state.isLoading = false;
        state.error = null;
      })
      .addCase(requestPasswordReset.rejected, rejected)
      .addCase(resetPassword.pending, pending)
      .addCase(resetPassword.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(resetPassword.rejected, rejected)
      .addCase(completeGoogleSignup.pending, pending)
      .addCase(completeGoogleSignup.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(completeGoogleSignup.rejected, rejected)
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.error = null;
      });
  },
});

export const { setUser, clearAuth, clearAuthErrors, setFieldErrors } =
  authSlice.actions;
export default authSlice.reducer;
