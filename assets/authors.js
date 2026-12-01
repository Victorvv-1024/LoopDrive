// Authors and affiliations for the public page.
// Public edition only: build_supp.py drops this file, its <script> tag and assets/affil/,
// so the supplementary edition keeps "Anonymous authors".
// authors[].affiliations are 1-based indices into affiliations[]; url is optional.
window.LOOPDRIVE_AUTHORS = {
  authors: [
    { name: "Haodi Weng",      affiliations: [1], url: "https://vweng.org" },
    { name: "Bohan Li",        affiliations: [2], url: "https://arlo0o.github.io/libohan.github.io/" },
    { name: "Tong Zhao",       affiliations: [3] },
    { name: "Dongcheng Luo",   affiliations: [4] },
    { name: "Zhenxin Diao",    affiliations: [5] },
    { name: "Xiwu Chen",       affiliations: [6] },
    { name: "Feiyang Tan",     affiliations: [6] },
    { name: "Hangning Zhou",   affiliations: [6] },
    { name: "Hao Zhao",        affiliations: [7], url: "https://sites.google.com/view/fromandto" }
  ],
  // scale: optical size relative to the common logo height (wide or heavy marks are set smaller).
  affiliations: [
    { name: "The Hong Kong Polytechnic University",  logo: "assets/affil/polyu.svg",    scale: 0.85 },
    { name: "Shanghai Jiao Tong University",         logo: "assets/affil/sjtu.png" },
    { name: "Tongji University",                     logo: "assets/affil/tongji.png",   scale: 1.05 },
    { name: "Communication University of China",     logo: "assets/affil/cuc.svg" },
    { name: "Beijing Institute of Technology",       logo: "assets/affil/bit.png" },
    { name: "Afari Intelligent Drive",               logo: "assets/affil/afari.png",    scale: 0.8 },
    { name: "Tsinghua University",                   logo: "assets/affil/tsinghua.svg" }
  ],
  // Order of the logo strip (1-based indices into affiliations[]); the numbering above is unchanged.
  logoOrder: [1, 7, 2, 3, 4, 5, 6]
};
