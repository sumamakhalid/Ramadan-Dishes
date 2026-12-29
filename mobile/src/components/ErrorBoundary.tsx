import React from 'react';
import { View } from 'react-native';
import { CloudAlert } from 'lucide-react-native';
import i18n from '@/i18n';
import { makeStyles } from '@/theme';
import { EmptyState } from './EmptyState';

interface State {
  error: Error | null;
}

/**
 * Last line of defence: a render error anywhere shows a friendly screen with
 * "Try again" instead of a white screen. Uses i18n directly because hooks
 * aren't available in class components.
 */
export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error) {
    if (__DEV__) {
      console.warn('ErrorBoundary caught:', error);
    }
  }

  render() {
    if (!this.state.error) {
      return this.props.children;
    }
    return <ErrorScreen onRetry={() => this.setState({ error: null })} />;
  }
}

/** The friendly "Something went wrong" screen, in the current light/dark palette. */
function ErrorScreen({ onRetry }: { onRetry: () => void }) {
  const styles = useStyles();
  return (
    <View style={styles.root} testID="error-boundary">
      <EmptyState
        icon={CloudAlert}
        title={i18n.t('errors.title')}
        message={i18n.t('errors.boundaryMessage')}
        actionLabel={i18n.t('common.retry')}
        onAction={onRetry}
      />
    </View>
  );
}

const useStyles = makeStyles(colors => ({
  root: { flex: 1, backgroundColor: colors.background, justifyContent: 'center' },
}));
