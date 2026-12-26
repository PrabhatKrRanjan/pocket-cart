import { Component, type ErrorInfo, type ReactNode } from 'react';
import { WarningCircleIcon } from '@phosphor-icons/react';
import { Button } from '@/components/ui/Button';
import { MESSAGES } from '@/constants/messages';

interface Props {
  readonly children: ReactNode;
}

interface State {
  readonly hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  override state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  override componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Error captured by boundary fallback UI
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[70dvh] flex-col items-center justify-center px-4 text-center">
          <WarningCircleIcon className="mb-4 h-12 w-12 text-rose-600" weight="duotone" />
          <h1 className="text-xl font-bold text-ink">{MESSAGES.errors.unexpectedRender}</h1>
          <p className="mt-2 max-w-md text-sm text-ink-secondary">
            Refresh the page or return to the storefront to continue shopping.
          </p>
          <Button
            className="mt-6"
            onClick={() => {
              this.setState({ hasError: false });
              window.location.href = '/';
            }}
          >
            Back to home
          </Button>
        </div>
      );
    }
    return this.props.children;
  }
}
