import { useState } from "react";
import type { Adegan } from "../deck/types";

interface Props {
  adegan: Adegan | undefined;
  caption: string;
  hashtag: string[];
}

/** Detail adegan aktif + caption siap salin. */
export function PanelDetail({ adegan, caption, hashtag }: Props) {
  const [tersalin, setTersalin] = useState<string | null>(null);

  const salin = async (label: string, teks: string) => {
    try {
      await navigator.clipboard.writeText(teks);
      setTersalin(label);
      window.setTimeout(() => setTersalin(null), 1600);
    } catch {
      setTersalin(null);
    }
  };

  const captionPenuh = `${caption} ${hashtag.join(" ")}`;

  return (
    <div className="flex flex-col gap-3" data-testid="panel-detail">
      {adegan ? (
        <>
          <div>
            <div className="label-mikro">Subtitle panggung</div>
            <p className="mt-1 text-[12px] leading-relaxed" data-testid="teks-subtitle">
              {adegan.subtitle}
            </p>
          </div>
          <div>
            <div className="label-mikro">Narasi TTS</div>
            <p className="mt-1 text-[12px] leading-relaxed" style={{ color: "var(--zy-mute)" }} data-testid="teks-narasi">
              {adegan.narasi}
            </p>
          </div>
          <div>
            <div className="label-mikro">Blok visual ({adegan.blok.length})</div>
            <div className="mt-1 flex flex-wrap gap-1">
              {adegan.blok.map((b, i) => (
                <span
                  key={i}
                  className="rounded-md border px-1.5 py-0.5 font-mono text-[10px]"
                  style={{ borderColor: "var(--zy-hair)", color: "var(--zy-mute)" }}
                >
                  {b.jenis}
                </span>
              ))}
            </div>
          </div>
        </>
      ) : null}

      <div className="flex flex-wrap gap-1.5">
        <button type="button" className="tombol" onClick={() => salin("caption", captionPenuh)} data-testid="salin-caption">
          {tersalin === "caption" ? "✓ Tersalin" : "Salin caption"}
        </button>
        <button
          type="button"
          className="tombol"
          onClick={() => salin("narasi", adegan?.narasi ?? "")}
          data-testid="salin-narasi"
        >
          {tersalin === "narasi" ? "✓ Tersalin" : "Salin narasi"}
        </button>
      </div>
    </div>
  );
}
