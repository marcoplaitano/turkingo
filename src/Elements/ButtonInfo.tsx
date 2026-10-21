import { useEffect, useRef, useState } from 'react';
import '../style/ButtonInfo.css'

interface PropsButtonInfo {
  enabled: boolean;
  infoText: string;
}

export default function ButtonInfo({ enabled, infoText }: PropsButtonInfo) {
  const [showTooltip, setShowTooltip] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Hide tooltip if user clicks anywhere else on the screen.
  useEffect(() => {
    if (!showTooltip) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node))
        setShowTooltip(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showTooltip]);

  return (
    <div className="button-info-container" ref={containerRef}>

      {(showTooltip && enabled) && (
        <div className="info-tooltip" role="tooltip">{infoText}</div>
      )}

      <button
        aria-label="Show help"
        aria-expanded={showTooltip}
        type="button"
        className="btn btn-info"
        onClick={() => setShowTooltip((prev) => !prev)}
        disabled={!enabled}
      >
        &#128712;
      </button>
    </div>
  );
}
