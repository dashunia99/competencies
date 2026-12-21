import { Component } from 'react';
import { useLocation } from 'react-router-dom';
import ErrorState from './ErrorState';

class StateErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() { return { failed: true }; }

  render() {
    if (this.state.failed) {
      return <ErrorState fullPage={this.props.fullPage} onRetry={this.props.fullPage ? undefined : () => this.setState({ failed: false })} />;
    }
    return this.props.children;
  }
}

export default function RouteErrorBoundary(props) {
  const location = useLocation();
  return <StateErrorBoundary key={`${location.pathname}${location.search}`} {...props} />;
}
