"use client";

import { Component, type ReactNode } from "react";

interface ModelErrorBoundaryProps {
  children: ReactNode;
  modelPath?: string;
  title: string;
  missingFile: string;
  onError?: (error: Error) => void;
}

interface ModelErrorBoundaryState {
  error: Error | null;
}

export class ModelErrorBoundary extends Component<
  ModelErrorBoundaryProps,
  ModelErrorBoundaryState
> {
  constructor(props: ModelErrorBoundaryProps) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error): ModelErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error) {
    this.props.onError?.(error);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    const message = String(error.message || "");
    const isMissingFile = /<!doctype|not valid JSON|Could not load/i.test(
      message,
    );

    return (
      <div className="model-error">
        <div>
          <h3>{this.props.title}</h3>
          <p>{isMissingFile ? this.props.missingFile : message}</p>
          {this.props.modelPath && <code>public{this.props.modelPath}</code>}
        </div>
      </div>
    );
  }
}
