"use client"

import { Component, type ReactNode } from "react"

/**
 * Trackers are never worth the page: when an ad blocker or a dropped connection
 * stops one of their files, leave them out instead of showing the error screen.
 */
export class OptionalBoundary extends Component<
  Readonly<{ children: ReactNode }>,
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}
