import { BrandMark } from "@/components/shared/BrandMark";

interface LoaderProps {
  collapsing: boolean;
  visible: boolean;
}

export function Loader({ collapsing, visible }: LoaderProps) {
  if (!visible) return null;

  return (
    <div
      className="loader"
      aria-hidden="true"
      style={{
        clipPath: collapsing ? "inset(100% 0 0 0)" : "inset(0 0 0 0)",
        transition: collapsing ? "clip-path 600ms var(--ease-io)" : undefined,
        pointerEvents: collapsing ? "none" : "auto",
      }}
    >
      <div className="loader-spin">
        <BrandMark size={30} />
      </div>
      <div
        className="font-mono-code"
        style={{
          position: "fixed",
          bottom: "26px",
          left: "50%",
          transform: "translateX(-50%)",
          fontWeight: 500,
          fontSize: "13px",
          letterSpacing: "0.02em",
          color: "var(--ink)",
        }}
      >
        RxVerify
      </div>
    </div>
  );
}
