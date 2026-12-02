// Authors and affiliations for the public page.
// Public edition only: build_supp.py drops this file, its <script> tag and assets/affil/,
// so the supplementary edition keeps "Anonymous authors".
// authors[].affiliations are 1-based indices into affiliations[]; url and marks are optional.
// marks are footnote symbols appended after the affiliation numbers and explained in notes[].
window.LOOPDRIVE_AUTHORS = {
  authors: [
    { name: "Haodi Weng",      affiliations: [1, 6], marks: ["*"], url: "https://vweng.org" },
    { name: "Bohan Li",        affiliations: [2, 6], marks: ["*"], url: "https://arlo0o.github.io/libohan.github.io/" },
    { name: "Tong Zhao",       affiliations: [3, 6], marks: ["*"] },
    { name: "Dongcheng Luo",   affiliations: [4, 6], marks: ["*"] },
    { name: "Zhenxin Diao",    affiliations: [5, 6], marks: ["*"] },
    { name: "Xiwu Chen",       affiliations: [6] },
    { name: "Feiyang Tan",     affiliations: [6] },
    { name: "Hangning Zhou",   affiliations: [6] },
    { name: "Hao Zhao",        affiliations: [7], marks: ["\u2709"], url: "https://sites.google.com/view/fromandto" }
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
  // Footnotes under the affiliations, matching the arXiv title block.
  notes: [
    { mark: "*",      text: "Work done during an internship at Afari Intelligent Drive." },
    { mark: "\u2709", text: "Corresponding author." }
  ],
  contacts: [
    { name: "Haodi Weng", email: "hello@vweng.org" },
    { name: "Hao Zhao",   email: "zhaohao@air.tsinghua.edu.cn" }
  ],
  // Order of the logo strip (1-based indices into affiliations[]); the numbering above is unchanged.
  logoOrder: [1, 7, 2, 3, 4, 5, 6]
};
