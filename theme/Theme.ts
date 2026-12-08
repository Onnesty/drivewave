

export const Colors = {
  background: '#0F0F0F',
  surface: '#ffffff',
  text: '#FFFFF0',
  muted: '#475569',
  border: '#888888',
  accent: '#86EFAC',
  accentSoft: '#dbeafe',
  drawerBackground: '#181818',
  drawerActiveBackground: '#2B2B2B',
  drawerInactiveText: '#C8C8C8',
  drawerOverlay: 'rgba(0, 0, 0, 0.55)',
};

export const Fonts = {
    
    title: 'Outfit',
    text: 'Onest',
}

export const ToastStyles = {
  Card: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.accent,
    backgroundColor: Colors.drawerBackground,
  },
  Text: {
    color: Colors.text,
    fontFamily: Fonts.text,
    fontSize: 14,
    textAlign: 'center',
  },
} as const;
