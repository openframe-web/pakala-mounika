/**
 * Real photographs used across the store, with the attribution their
 * Creative Commons licences require (shown on /photo-credits).
 * Files live in public/photos. Replace them with your own product
 * photography whenever you have it: upload photos per product in
 * Admin → Products (they take priority), or swap the files here.
 */
export type Photo = {
  src: string;
  alt: string;
  width: number;
  height: number;
  credit: { title: string; author: string; license: string; licenseUrl: string; source: string };
};

export const PHOTOS: Record<string, Photo> = {
  "murukku": {
    "src": "/photos/murukku.webp",
    "alt": "A heap of crisp golden rice-flour murukku",
    "width": 1280,
    "height": 720,
    "credit": {
      "title": "A Traditional Tamil Snack Murukku.jpg",
      "author": "Thamizhpparithi Maari",
      "license": "CC BY-SA 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
      "source": "https://commons.wikimedia.org/wiki/File:A_Traditional_Tamil_Snack_Murukku.jpg"
    }
  },
  "avakaya": {
    "src": "/photos/avakaya.webp",
    "alt": "Andhra avakaya mango pickle glistening with red chilli oil",
    "width": 1280,
    "height": 907,
    "credit": {
      "title": "Aavakaya.JPG",
      "author": "Bhaskaranaidu",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:Aavakaya.JPG"
    }
  },
  "ariselu": {
    "src": "/photos/ariselu.webp",
    "alt": "Three dark, glossy ariselu on a white plate",
    "width": 1280,
    "height": 1112,
    "credit": {
      "title": "Ariselu.jpg",
      "author": "T.sujatha",
      "license": "CC BY-SA 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
      "source": "https://commons.wikimedia.org/wiki/File:Ariselu.jpg"
    }
  },
  "benne-murukku": {
    "src": "/photos/benne-murukku.webp",
    "alt": "Butter murukku served on a woven mat with flowers",
    "width": 1280,
    "height": 1024,
    "credit": {
      "title": "Benne Mucchore.jpg",
      "author": "Vaidehi Pujary",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:Benne_Mucchore.jpg"
    }
  },
  "boondi": {
    "src": "/photos/boondi.webp",
    "alt": "Four boondi laddus on a cream plate",
    "width": 1280,
    "height": 960,
    "credit": {
      "title": "Boondi Laddu.JPG",
      "author": "Tamizhmuhil",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:Boondi_Laddu.JPG"
    }
  },
  "buniya": {
    "src": "/photos/buniya.webp",
    "alt": "Rows of freshly rolled golden boondi laddus",
    "width": 1050,
    "height": 1400,
    "credit": {
      "title": "Buniya Ko Laddu 1.jpg",
      "author": "Gaurav Dhwaj Khadka",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:Buniya_Ko_Laddu_1.jpg"
    }
  },
  "assorted": {
    "src": "/photos/assorted.webp",
    "alt": "A steel plate of assorted festival laddus",
    "width": 1280,
    "height": 1177,
    "credit": {
      "title": "Janmashtami laddu.jpg",
      "author": "Vidya pmysore",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:Janmashtami_laddu.jpg"
    }
  },
  "making": {
    "src": "/photos/making.webp",
    "alt": "A cook stirring fresh boondi in a large kadai",
    "width": 1280,
    "height": 960,
    "credit": {
      "title": "Laddu making.jpg",
      "author": "Satdeep Gill",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:Laddu_making.jpg"
    }
  },
  "making-wok": {
    "src": "/photos/making-wok.webp",
    "alt": "Golden boondi being mixed in a wide iron kadai",
    "width": 1280,
    "height": 854,
    "credit": {
      "title": "Laddu preparation for Punjabi wedding 04.jpg",
      "author": "Satdeep Gill",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:Laddu_preparation_for_Punjabi_wedding_04.jpg"
    }
  },
  "tradition": {
    "src": "/photos/tradition.webp",
    "alt": "Steel dabbas filled with homemade laddus and snacks, seen from above",
    "width": 1280,
    "height": 911,
    "credit": {
      "title": "Laddu tradition.jpg",
      "author": "Shraddhasinghuikey",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:Laddu_tradition.jpg"
    }
  },
  "sunnundalu": {
    "src": "/photos/sunnundalu.webp",
    "alt": "Minapa sunnundalu (urad dal laddus) on a steel plate",
    "width": 1280,
    "height": 951,
    "credit": {
      "title": "Minapa Sunnundalu.jpg",
      "author": "మురళీకృష్ణ ముసునూరి",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:Minapa_Sunnundalu.jpg"
    }
  },
  "ravva": {
    "src": "/photos/ravva.webp",
    "alt": "A pile of ravva laddus studded with cashews and raisins",
    "width": 1280,
    "height": 850,
    "credit": {
      "title": "Rava Laddu.jpg",
      "author": "Sudiptorana",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:Rava_Laddu.jpg"
    }
  }
};

/** Default photo per product slug, used until the shop uploads its own. */
export const PRODUCT_PHOTOS: Record<string, string> = {
  "boondi-laddu": "boondi",
  "ariselu": "ariselu",
  "mango-pickle-avakaya": "avakaya",
  "murukulu-karapusa": "murukku",
  "sunnundalu": "sunnundalu",
  "ravva-laddu": "ravva",
  "butter-murukulu": "benne-murukku"
};

export const photo = (key: string): Photo | undefined => PHOTOS[key];
