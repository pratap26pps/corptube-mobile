import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

type ThemeMode = "light" | "dark" | "system";

interface UiState {
  themeMode: ThemeMode;
  isOnboarded: boolean;
}

const initialState: UiState = {
  themeMode: "system",
  isOnboarded: false,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    setThemeMode(state, action: PayloadAction<ThemeMode>) {
      state.themeMode = action.payload;
    },
    setOnboarded(state, action: PayloadAction<boolean>) {
      state.isOnboarded = action.payload;
    },
  },
});

export const { setThemeMode, setOnboarded } = uiSlice.actions;
export default uiSlice.reducer;
