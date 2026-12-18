// 由 scripts/build-design.ts 从 DESIGN.md 生成，不要手改。
export const defaultTheme = "paper";
export const themes = [
  {
    "id": "paper",
    "name": "纸墨",
    "source": "Flexoki 纸墨灰阶（github.com/kepano/flexoki）+ 中国传统色（github.com/zerosoul/chinese-colors）",
    "swatch": {
      "light": {
        "bg": "#FFFCF0",
        "ink": "#100F0F",
        "accent": "#9D2933"
      },
      "dark": {
        "bg": "#100F0F",
        "ink": "#CECDC3",
        "accent": "#DB5A6B"
      }
    }
  },
  {
    "id": "forest",
    "name": "森林",
    "source": "Everforest medium（github.com/sainnhe/everforest，\"designed to have soft contrast for eye protection\"）",
    "swatch": {
      "light": {
        "bg": "#FDF6E3",
        "ink": "#3D484D",
        "accent": "#425047"
      },
      "dark": {
        "bg": "#2D353B",
        "ink": "#D3C6AA",
        "accent": "#A7C080"
      }
    }
  },
  {
    "id": "warm",
    "name": "暖黄",
    "source": "Gruvbox（github.com/morhetz/gruvbox，\"contrast enough and still pleasant for the eyes\"）",
    "swatch": {
      "light": {
        "bg": "#FBF1C7",
        "ink": "#3C3836",
        "accent": "#AF3A03"
      },
      "dark": {
        "bg": "#282828",
        "ink": "#EBDBB2",
        "accent": "#FE8019"
      }
    }
  }
] as const;
