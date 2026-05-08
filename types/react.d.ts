import "react";

declare module "react" {
  interface ViewTransitionProps {
    children?: React.ReactNode;
    name?: string;
    onEnter?: () => void;
    onExit?: () => void;
    onShare?: () => void;
    onUpdate?: () => void;
  }

  const ViewTransition: React.FC<ViewTransitionProps>;
}

declare global {
  namespace React {
    interface CSSProperties {
      viewTransitionName?: string;
    }
  }
}
