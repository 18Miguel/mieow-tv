import type { Size } from '../size.ts';

export interface Box extends Size {
  readonly left: number;
  readonly top: number;
}

export function fitPicture(picture: Size, screen: Size): Box {
  const scale = Math.min(screen.width / picture.width, screen.height / picture.height);
  const width = picture.width * scale;
  const height = picture.height * scale;
  return {
    left: (screen.width - width) / 2,
    top: (screen.height - height) / 2,
    width,
    height,
  };
}
