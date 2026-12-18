export const fonts = {
  display: 'PlusJakartaSans_700Bold',
  displayBold: 'PlusJakartaSans_700Bold',
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
};

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceMuted: string;
  primary: string;
  primaryDark: string;
  onPrimary: string;
  sage: string;
  sageSoft: string;
  caramel: string;
  text: string;
  muted: string;
  border: string;
  error: string;
  success: string;
}

export const lightColors: ThemeColors = {
  background: '#FFF8F0',
  surface: '#FFFFFF',
  surfaceMuted: '#FFF1E4',
  primary: '#F97316',
  primaryDark: '#EA580C',
  onPrimary: '#FFFFFF',
  sage: '#FFE4CC',
  sageSoft: '#FFF1E4',
  caramel: '#F59E0B',
  text: '#211712',
  muted: '#8A7B70',
  border: '#F1E2D3',
  error: '#DC2626',
  success: '#16A34A',
};

export const darkColors: ThemeColors = {
  background: '#171210',
  surface: '#241B16',
  surfaceMuted: '#31241B',
  primary: '#FB923C',
  primaryDark: '#7C2D12',
  onPrimary: '#FFFFFF',
  sage: '#4A2C17',
  sageSoft: '#332016',
  caramel: '#FBBF24',
  text: '#FFF7ED',
  muted: '#C4B2A4',
  border: '#3D2C21',
  error: '#FCA5A5',
  success: '#4ADE80',
};
