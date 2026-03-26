export const typography = {
  heading1: { fontSize: 24, fontWeight: '700' as const },
  heading2: { fontSize: 20, fontWeight: '700' as const },
  heading3: { fontSize: 18, fontWeight: '600' as const },

  body: { fontSize: 16, fontWeight: '400' as const },
  bodySmall: { fontSize: 14, fontWeight: '400' as const },

  amount: { fontSize: 20, fontWeight: '600' as const },
  amountSmall: { fontSize: 16, fontWeight: '600' as const },

  label: { fontSize: 12, fontWeight: '500' as const, textTransform: 'uppercase' as const },
  caption: { fontSize: 12, fontWeight: '400' as const },

  button: { fontSize: 16, fontWeight: '600' as const },
  buttonSmall: { fontSize: 14, fontWeight: '500' as const },
} as const;
