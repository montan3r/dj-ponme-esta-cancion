export function SongArtwork({
  src,
  alt,
  size = 56,
}: {
  src: string | null;
  alt: string;
  size?: number;
}) {
  return (
    <div
      className="shrink-0 rounded-lg overflow-hidden bg-zinc-800 flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} className="w-full h-full object-cover" />
      ) : (
        <span className="text-xl">🎵</span>
      )}
    </div>
  );
}
