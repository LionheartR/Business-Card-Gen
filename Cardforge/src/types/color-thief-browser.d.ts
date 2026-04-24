declare module 'color-thief-browser' {
  export class ColorThief {
    getPalette(img: HTMLImageElement, colorCount?: number): number[][]
  }
}
