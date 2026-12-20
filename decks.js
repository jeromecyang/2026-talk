/**
 * Inline HTML mini-decks for 2026-talk/index.html
 *
 * How to add or edit a deck:
 * 1. Add an entry to window.TALK_DECKS with a unique key (e.g. "2b-trimurti").
 * 2. On the matching item in content.json, set:
 *      "mode": "deck", "deck": "2b-trimurti"
 *
 * Supported slide layouts:
 *  - "cover"   : { layout: "cover", kicker, title, subtitle, note }
 *  - "bullets" : { layout: "bullets", kicker, title, items: [{ heading, body }], footer }
 *  - "cards"   : { layout: "cards", kicker, title, cards: [{ tag, title, body, image?, imageAlt?, imageFit?, imagePosition? }] }
 *  - "quote"   : { layout: "quote", kicker, quote, attribution }
 *  - "split"   : { layout: "split", kicker, title, body, image, caption }
 *  - "image"   : { layout: "image", kicker?, title?, image, caption?, imageFit?, imagePosition? }
 */

window.TALK_DECKS = {
  "1a-2026-review": {
    title: "主廚的2026年",
    slides: [
      {
        layout: "cover",
        kicker: "01-a · 2026 年度回顧",
        title: "休息之後，\n重新找回出發的節奏",
        subtitle: "從上次聽友小聚到今天之間，發生了哪些事？",
        note: "方向鍵 ← → 換頁 · F 全螢幕 · Esc 返回大綱",
      },
      {
        layout: "cards",
        kicker: "2026 關鍵片段",
        title: "這一年走過的三條主線",
        cards: [
          {
            tag: "MAR · INDIA",
            title: "北印度與旁遮普",
            body: "色彩節現場、恆河文明脈絡、走進五河之地阿姆利則。",
          },
          {
            tag: "JUL & NOV · EUROPE",
            title: "蘇格蘭高地與歐陸渡輪",
            body: "天空島、英荷跨海夜渡輪、阿姆斯特丹到慕尼黑臥鋪列車。",
          },
          {
            tag: "OCT · ANDES",
            title: "玻利維亞與智利",
            body: "從拉巴斯纜車、波托西銀礦山城，一路穿越烏尤尼鹽沼與安地斯高原。",
          },
        ],
      },
      {
        layout: "quote",
        kicker: "今年的小小體悟",
        quote: "「暫停不是離開，而是為了把接下來想說的故事，說得更從容。」",
        attribution: "旅行熱炒店 · 2026/2027 講座與聽友小聚",
      },
    ],
  },

  "2b-trimurti": {
    title: "Holi 的印度教起源",
    slides: [
      // {
      //   layout: "cover",
      //   kicker: "02-b · 印度金三角與旁遮普",
      //   title: "三相神（Trimūrti）",
      //   subtitle: "創造、維持、毀滅與再生 — 理解印度神廟與節慶的鑰匙",
      //   note: "HTML 簡報範例 · 可在 decks.js 中直接修改文字或加入圖片",
      // },
      {
        layout: "cards",
        title: "三相神（Trimūrti）",
        cards: [
          {
            image: "https://static.wikia.nocookie.net/mythology/images/1/12/Lord-brahma-mantras.jpg",
            imagePosition: "center top",
            tag: "創造者",
            title: "梵天 BRAHMA",
            body: "四面之神，象徵宇宙的創造與知識起源；但在印度現存專屬神廟極少。",
          },
          {
            image: "https://static.wikia.nocookie.net/mythology/images/4/4b/Maha_Vishnu_By_Spectrum1.jpg",
            imagePosition: "center top",
            tag: "維持者",
            title: "毗濕奴 VISHNU",
            body: "宇宙秩序的守護者，擁有十大化身（阿凡達，Avatar），深受民間愛戴。",
          },
          {
            image: "https://static.wikia.nocookie.net/mythology/images/4/4d/Shiva.jpg",
            imagePosition: "center top",
            tag: "毀滅者與再生者",
            title: "濕婆 SHIVA",
            body: "在毀滅中開啟新循環，兼具苦行者與宇宙舞王的形象，是印度香火最盛的主神之一。",
          },
        ],
      },
      {
        layout: "cards",
        title: "毗濕奴的化身（Avatar）們",
        cards: [
          {
            image: "https://static.wikia.nocookie.net/mythology/images/f/f7/Images_%282%29.jpeg",
            imagePosition: "center top",
            tag: "第七化身",
            title: "羅摩 RAMA",
            body: "史詩《羅摩衍那》的主角，象徵正義與理想君主。跟隨者神猴哈奴曼（Hanuman），是西遊記裡孫悟空可能的原型。",
          },
          {
            image: "https://static.wikia.nocookie.net/mythology/images/6/6c/220px-Krishna.jpg",
            imagePosition: "center top",
            tag: "第八化身",
            title: "克利須拿 KRISHNA",
            body: "吹笛牧童與《薄伽梵歌》的哲理導師，更是北印度色彩節／侯麗節傳說裡最受喜愛的主角。",
          },
          {
            image: "https://upload.wikimedia.org/wikipedia/commons/8/8b/The_Buddha_avatar_of_Vishnu_%286124588399%29.jpg",
            imagePosition: "center top",
            tag: "第九化身",
            title: "佛陀 BUDDHA",
            body: "釋迦牟尼佛在印度教傳統中被納入毗濕奴的第九化身，展現了印度宗教史上彼此融合與吸收的特色。",
          },
        ],
      },
      {
        layout: "image",
        title: "克利須拿 (Krishna) 與拉達 (Radha) 的愛情故事",
        image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/14/Radha_Syamasundar_Vrindavan_Radhastami_2004.jpg/960px-Radha_Syamasundar_Vrindavan_Radhastami_2004.jpg",
      },
      {
        layout: "image",
        title: "Holi 名稱的由來：普拉赫拉達 (Prahlada) 與霍麗卡 (Holika)",
        image: "https://www.hinduamerican.org/wp-content/uploads/2026/02/Prahlada-Holika-story-image-ai-2.webp",
      },
      // {
      //   layout: "bullets",
      //   kicker: "旅行現場怎麼辨認？",
      //   title: "逛神廟時的三個小線索",
      //   items: [
      //     {
      //       heading: "看座騎（Vahana）",
      //       body: "神廟入口常見神獸雕像：公牛南迪（Nandi）代表濕婆廟，金翅鳥迦樓羅（Garuda）代表毗濕奴廟。",
      //     },
      //     {
      //       heading: "看額頭印記（Tilaka）",
      //       body: "三條橫線多為濕婆派信徒；U 型或 V 型豎紋多為毗濕奴派信徒。",
      //     },
      //     {
      //       heading: "接軌下一個主題",
      //       body: "毗濕奴的第八化身「克利須拿（Krishna）」，正是北印度色彩節／侯麗節傳說的主角之一。",
      //     },
      //   ],
      //   footer: "下一點：2c 克利須拿與色彩節/侯麗節",
      // },
    ],
  },
};
