import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { Button } from 'react-native-paper';
import { colors, spacing, borderRadius } from '@/styles';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    if (__DEV__) {
      console.error('ErrorBoundary caught:', error, errorInfo);
    }
    // TODO: Log to Crashlytics in production
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const message = this.state.error?.message || 'An unexpected error occurred';
    const truncated = message.length > 100 ? `${message.slice(0, 100)}...` : message;

    return (
      <View style={styles.container}>
        <View style={styles.logo} accessibilityRole="image" accessibilityLabel="SplitSmart">
          <Text style={styles.logoText}>S</Text>
        </View>

        <Text style={styles.title}>Something went wrong</Text>
        <Text style={styles.subtitle}>{truncated}</Text>

        <Button
          mode="contained"
          onPress={this.handleReset}
          buttonColor={colors.primary}
          style={styles.button}
          accessibilityLabel="Try again"
        >
          Try Again
        </Button>

        {__DEV__ && this.state.error?.stack && (
          <ScrollView style={styles.stackContainer}>
            <Text style={styles.stackText}>{this.state.error.stack}</Text>
          </ScrollView>
        )}
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    paddingHorizontal: spacing.xl,
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  logoText: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.textInverse,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  button: {
    borderRadius: borderRadius.md,
  },
  stackContainer: {
    marginTop: spacing.xl,
    maxHeight: 200,
    width: '100%',
    backgroundColor: colors.surfaceVariant,
    borderRadius: borderRadius.sm,
    padding: spacing.sm,
  },
  stackText: {
    fontSize: 10,
    fontFamily: 'monospace',
    color: colors.textSecondary,
  },
});
