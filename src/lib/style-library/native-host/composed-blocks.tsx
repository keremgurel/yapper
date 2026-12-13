import {
  Component,
  createElement,
  type ComponentType,
  type ReactNode,
} from "react";
import * as kit from "../compose/block-kit";
import * as jsxRuntime from "../compose/block-kit-jsx";
import { BLOCK_KIT, BLOCK_KIT_JSX } from "../compose/kit-names";

/**
 * Blocks Chirpy wrote, by the hash of their built module. The editor defines
 * each once per page (`yapperStyleHost.define`) before a frame names it; the
 * module gets the block kit and nothing else.
 */

export interface ComposedProps {
  options: Record<string, unknown>;
  content: Record<string, unknown>;
  placement: "frame";
}
type Factory = (require: (name: string) => unknown) => { default?: unknown };

const defined = new Map<string, ComponentType<ComposedProps>>();

function kitFor(name: string): unknown {
  if (name === BLOCK_KIT) return kit;
  if (name === BLOCK_KIT_JSX) return jsxRuntime;
  throw new Error(`A written block may not import ${name}.`);
}

/** False when the module throws or has no component, so the editor can say so. */
export function defineComposed(key: string, factory: Factory): boolean {
  if (defined.has(key)) return true;
  try {
    const exported = factory(kitFor).default;
    if (typeof exported !== "function") return false;
    defined.set(key, exported as ComponentType<ComposedProps>);
    return true;
  } catch {
    return false;
  }
}

export const isComposed = (key: string | undefined) =>
  key ? defined.has(key) : false;

/** Draws the written block defined under `sourceKey`, inside its boundary. */
export function ComposedBlock({
  sourceKey,
  ...props
}: ComposedProps & { sourceKey: string }) {
  const written = defined.get(sourceKey);
  return written ? (
    <ComposedBoundary>{createElement(written, props)}</ComposedBoundary>
  ) : null;
}

/** A written block that throws while drawing draws nothing, and the rest still draw. */
export class ComposedBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
