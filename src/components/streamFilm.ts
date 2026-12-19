import type Hls from 'hls.js';

/**
 * Starts a film in a video element and returns a function that lets go of it. Films are cut
 * into short pieces (HLS), so they start quickly and can run at a high bit rate. iPhones play
 * that themselves, and only start with sound if asked inside the tap, so there everything
 * happens at once. Other browsers get a small player library, loaded on the first play.
 */
export function streamFilm(video: HTMLVideoElement, src: string, at = 0): () => void {
  const play = () => void video.play().catch(() => {});
  const direct = () => {
    video.src = src;
    if (at) video.currentTime = at;
    play();
  };

  if (!('MediaSource' in window)) {
    direct();
    return () => {
      video.removeAttribute('src');
      video.load();
    };
  }

  let hls: Hls | undefined;
  let gone = false;
  import('hls.js/light')
    .then(({ default: Player }) => {
      if (gone) return;
      const player = new Player({ startPosition: at || -1 });
      hls = player;
      player.on(Player.Events.MANIFEST_PARSED, () => {
        // Begin at full quality; it steps down by itself if the connection can't keep up.
        player.startLevel = player.levels.length - 1;
        play();
      });
      player.on(Player.Events.ERROR, (_, e) => {
        if (!e.fatal) return;
        if (e.type === Player.ErrorTypes.NETWORK_ERROR) player.startLoad();
        else if (e.type === Player.ErrorTypes.MEDIA_ERROR) player.recoverMediaError();
      });
      player.loadSource(src);
      player.attachMedia(video);
    })
    .catch(() => !gone && direct());

  return () => {
    gone = true;
    hls?.destroy();
  };
}
