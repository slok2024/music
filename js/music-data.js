/* SONORA Music Data & Theory Library - Auto-generated & pitch-validated */
(function () {
'use strict';
const DATA = {
  "OPEN_MIDI": [
    40,
    45,
    50,
    55,
    59,
    64
  ],
  "TONE_PCS": [
    "C",
    "C#",
    "D",
    "D#",
    "E",
    "F",
    "F#",
    "G",
    "G#",
    "A",
    "A#",
    "B"
  ],
  "DISPLAY_PCS": [
    "C",
    "C♯",
    "D",
    "E♭",
    "E",
    "F",
    "F♯",
    "G",
    "A♭",
    "A",
    "B♭",
    "B"
  ],
  "SHARP_PCS": [
    "C",
    "C#",
    "D",
    "D#",
    "E",
    "F",
    "F#",
    "G",
    "G#",
    "A",
    "A#",
    "B"
  ],
  "FLAT_PCS": [
    "C",
    "Db",
    "D",
    "Eb",
    "E",
    "F",
    "Gb",
    "G",
    "Ab",
    "A",
    "Bb",
    "B"
  ],
  "SOLFEGE": [
    "Do",
    "♯Do",
    "Re",
    "♯Re",
    "Mi",
    "Fa",
    "♯Fa",
    "Sol",
    "♯Sol",
    "La",
    "♯La",
    "Si"
  ],
  "CHORD_TYPES": [
    {
      "id": "maj",
      "suffix": "",
      "cn": "大三和弦",
      "intervals": [
        0,
        4,
        7
      ],
      "desc": "明亮、坚定、开阔"
    },
    {
      "id": "min",
      "suffix": "m",
      "cn": "小三和弦",
      "intervals": [
        0,
        3,
        7
      ],
      "desc": "柔和、忧郁、内敛"
    },
    {
      "id": "7",
      "suffix": "7",
      "cn": "属七和弦",
      "intervals": [
        0,
        4,
        7,
        10
      ],
      "desc": "带有推动解决的张力"
    },
    {
      "id": "maj7",
      "suffix": "maj7",
      "cn": "大七和弦",
      "intervals": [
        0,
        4,
        7,
        11
      ],
      "desc": "梦幻、温柔、都市感"
    },
    {
      "id": "min7",
      "suffix": "m7",
      "cn": "小七和弦",
      "intervals": [
        0,
        3,
        7,
        10
      ],
      "desc": "松弛、慵懒、R&B 质感"
    },
    {
      "id": "sus4",
      "suffix": "sus4",
      "cn": "挂四和弦",
      "intervals": [
        0,
        5,
        7
      ],
      "desc": "悬而未决的期待感"
    },
    {
      "id": "sus2",
      "suffix": "sus2",
      "cn": "挂二和弦",
      "intervals": [
        0,
        2,
        7
      ],
      "desc": "空灵、清澈、留白"
    },
    {
      "id": "add9",
      "suffix": "add9",
      "cn": "加九和弦",
      "intervals": [
        0,
        4,
        7,
        14
      ],
      "desc": "清新、闪耀的色彩"
    },
    {
      "id": "dim",
      "suffix": "dim",
      "cn": "减三和弦",
      "intervals": [
        0,
        3,
        6
      ],
      "desc": "紧张、戏剧性的过渡"
    },
    {
      "id": "5",
      "suffix": "5",
      "cn": "强力和弦",
      "intervals": [
        0,
        7
      ],
      "desc": "摇滚与金属的力量根基"
    }
  ],
  "CHORD_FINGERINGS": {
    "0": {
      "5": {
        "frets": [
          null,
          3,
          5,
          0,
          null,
          null
        ],
        "fingers": [
          null,
          1,
          3,
          0,
          null,
          null
        ],
        "barre": null
      },
      "7": {
        "frets": [
          null,
          3,
          2,
          3,
          1,
          0
        ],
        "fingers": [
          null,
          3,
          2,
          3,
          1,
          0
        ],
        "barre": null
      },
      "maj": {
        "frets": [
          null,
          3,
          2,
          0,
          1,
          0
        ],
        "fingers": [
          null,
          3,
          2,
          0,
          1,
          0
        ],
        "barre": null
      },
      "min": {
        "frets": [
          null,
          3,
          5,
          5,
          4,
          3
        ],
        "fingers": [
          null,
          1,
          3,
          3,
          2,
          1
        ],
        "barre": {
          "fret": 3,
          "from": 1,
          "to": 5
        }
      },
      "maj7": {
        "frets": [
          null,
          3,
          2,
          0,
          0,
          0
        ],
        "fingers": [
          null,
          2,
          1,
          0,
          0,
          0
        ],
        "barre": null
      },
      "min7": {
        "frets": [
          null,
          3,
          5,
          3,
          4,
          3
        ],
        "fingers": [
          null,
          1,
          3,
          1,
          2,
          1
        ],
        "barre": {
          "fret": 3,
          "from": 1,
          "to": 5
        }
      },
      "sus4": {
        "frets": [
          null,
          3,
          3,
          0,
          1,
          1
        ],
        "fingers": [
          null,
          3,
          3,
          0,
          1,
          1
        ],
        "barre": null
      },
      "sus2": {
        "frets": [
          null,
          3,
          0,
          0,
          1,
          null
        ],
        "fingers": [
          null,
          3,
          0,
          0,
          1,
          null
        ],
        "barre": null
      },
      "add9": {
        "frets": [
          null,
          3,
          0,
          0,
          1,
          0
        ],
        "fingers": [
          null,
          3,
          0,
          0,
          1,
          0
        ],
        "barre": null
      },
      "dim": {
        "frets": [
          null,
          3,
          4,
          5,
          4,
          null
        ],
        "fingers": [
          null,
          1,
          2,
          3,
          2,
          null
        ],
        "barre": null
      }
    },
    "1": {
      "5": {
        "frets": [
          null,
          4,
          6,
          6,
          null,
          null
        ],
        "fingers": [
          null,
          1,
          3,
          3,
          null,
          null
        ],
        "barre": null
      },
      "7": {
        "frets": [
          null,
          4,
          3,
          1,
          0,
          1
        ],
        "fingers": [
          null,
          4,
          3,
          1,
          0,
          1
        ],
        "barre": null
      },
      "maj": {
        "frets": [
          null,
          4,
          3,
          1,
          2,
          1
        ],
        "fingers": [
          null,
          4,
          3,
          1,
          2,
          1
        ],
        "barre": null
      },
      "min": {
        "frets": [
          null,
          4,
          2,
          1,
          2,
          0
        ],
        "fingers": [
          null,
          4,
          2,
          1,
          2,
          0
        ],
        "barre": null
      },
      "maj7": {
        "frets": [
          null,
          4,
          3,
          1,
          1,
          1
        ],
        "fingers": [
          null,
          3,
          2,
          1,
          1,
          1
        ],
        "barre": {
          "fret": 1,
          "from": 3,
          "to": 5
        }
      },
      "min7": {
        "frets": [
          null,
          4,
          2,
          1,
          0,
          null
        ],
        "fingers": [
          null,
          4,
          2,
          1,
          0,
          null
        ],
        "barre": null
      },
      "sus4": {
        "frets": [
          null,
          4,
          4,
          1,
          2,
          2
        ],
        "fingers": [
          null,
          4,
          4,
          1,
          2,
          2
        ],
        "barre": null
      },
      "sus2": {
        "frets": [
          null,
          4,
          1,
          1,
          2,
          null
        ],
        "fingers": [
          null,
          4,
          1,
          1,
          2,
          null
        ],
        "barre": null
      },
      "add9": {
        "frets": [
          null,
          4,
          1,
          1,
          2,
          1
        ],
        "fingers": [
          null,
          3,
          1,
          1,
          2,
          1
        ],
        "barre": {
          "fret": 1,
          "from": 2,
          "to": 5
        }
      },
      "dim": {
        "frets": [
          null,
          4,
          2,
          0,
          2,
          null
        ],
        "fingers": [
          null,
          3,
          1,
          0,
          1,
          null
        ],
        "barre": null
      }
    },
    "2": {
      "5": {
        "frets": [
          null,
          null,
          0,
          2,
          3,
          null
        ],
        "fingers": [
          null,
          null,
          0,
          1,
          2,
          null
        ],
        "barre": null
      },
      "7": {
        "frets": [
          null,
          null,
          0,
          2,
          1,
          2
        ],
        "fingers": [
          null,
          null,
          0,
          2,
          1,
          2
        ],
        "barre": null
      },
      "maj": {
        "frets": [
          null,
          null,
          0,
          2,
          3,
          2
        ],
        "fingers": [
          null,
          null,
          0,
          1,
          2,
          1
        ],
        "barre": null
      },
      "min": {
        "frets": [
          null,
          null,
          0,
          2,
          3,
          1
        ],
        "fingers": [
          null,
          null,
          0,
          2,
          3,
          1
        ],
        "barre": null
      },
      "maj7": {
        "frets": [
          null,
          null,
          0,
          2,
          2,
          2
        ],
        "fingers": [
          null,
          null,
          0,
          1,
          1,
          1
        ],
        "barre": {
          "fret": 2,
          "from": 3,
          "to": 5
        }
      },
      "min7": {
        "frets": [
          null,
          null,
          0,
          2,
          1,
          1
        ],
        "fingers": [
          null,
          null,
          0,
          2,
          1,
          1
        ],
        "barre": null
      },
      "sus4": {
        "frets": [
          null,
          null,
          0,
          2,
          3,
          3
        ],
        "fingers": [
          null,
          null,
          0,
          1,
          2,
          2
        ],
        "barre": null
      },
      "sus2": {
        "frets": [
          null,
          null,
          0,
          2,
          3,
          0
        ],
        "fingers": [
          null,
          null,
          0,
          1,
          2,
          0
        ],
        "barre": null
      },
      "add9": {
        "frets": [
          null,
          null,
          0,
          2,
          5,
          2
        ],
        "fingers": [
          null,
          null,
          0,
          1,
          4,
          1
        ],
        "barre": null
      },
      "dim": {
        "frets": [
          null,
          null,
          0,
          1,
          3,
          1
        ],
        "fingers": [
          null,
          null,
          0,
          1,
          3,
          1
        ],
        "barre": null
      }
    },
    "3": {
      "5": {
        "frets": [
          null,
          null,
          1,
          3,
          4,
          null
        ],
        "fingers": [
          null,
          null,
          1,
          3,
          4,
          null
        ],
        "barre": null
      },
      "7": {
        "frets": [
          null,
          null,
          1,
          0,
          2,
          3
        ],
        "fingers": [
          null,
          null,
          1,
          0,
          2,
          3
        ],
        "barre": null
      },
      "maj": {
        "frets": [
          null,
          null,
          1,
          3,
          4,
          3
        ],
        "fingers": [
          null,
          null,
          1,
          3,
          4,
          3
        ],
        "barre": null
      },
      "min": {
        "frets": [
          null,
          null,
          1,
          3,
          4,
          2
        ],
        "fingers": [
          null,
          null,
          1,
          3,
          4,
          2
        ],
        "barre": null
      },
      "maj7": {
        "frets": [
          null,
          null,
          1,
          0,
          3,
          3
        ],
        "fingers": [
          null,
          null,
          1,
          0,
          3,
          3
        ],
        "barre": null
      },
      "min7": {
        "frets": [
          null,
          null,
          1,
          3,
          2,
          2
        ],
        "fingers": [
          null,
          null,
          1,
          3,
          2,
          2
        ],
        "barre": null
      },
      "sus4": {
        "frets": [
          null,
          null,
          1,
          3,
          4,
          4
        ],
        "fingers": [
          null,
          null,
          1,
          3,
          4,
          4
        ],
        "barre": null
      },
      "sus2": {
        "frets": [
          null,
          null,
          1,
          3,
          4,
          1
        ],
        "fingers": [
          null,
          null,
          1,
          2,
          3,
          1
        ],
        "barre": {
          "fret": 1,
          "from": 2,
          "to": 5
        }
      },
      "add9": {
        "frets": [
          null,
          null,
          1,
          0,
          4,
          1
        ],
        "fingers": [
          null,
          null,
          1,
          0,
          2,
          1
        ],
        "barre": {
          "fret": 1,
          "from": 2,
          "to": 5
        }
      },
      "dim": {
        "frets": [
          2,
          0,
          1,
          2,
          null,
          null
        ],
        "fingers": [
          2,
          0,
          1,
          2,
          null,
          null
        ],
        "barre": null
      }
    },
    "4": {
      "5": {
        "frets": [
          0,
          2,
          2,
          null,
          null,
          null
        ],
        "fingers": [
          0,
          1,
          1,
          null,
          null,
          null
        ],
        "barre": null
      },
      "7": {
        "frets": [
          0,
          2,
          0,
          1,
          0,
          0
        ],
        "fingers": [
          0,
          2,
          0,
          1,
          0,
          0
        ],
        "barre": null
      },
      "maj": {
        "frets": [
          0,
          2,
          2,
          1,
          0,
          0
        ],
        "fingers": [
          0,
          2,
          2,
          1,
          0,
          0
        ],
        "barre": null
      },
      "min": {
        "frets": [
          0,
          2,
          2,
          0,
          0,
          0
        ],
        "fingers": [
          0,
          1,
          1,
          0,
          0,
          0
        ],
        "barre": null
      },
      "maj7": {
        "frets": [
          0,
          2,
          1,
          1,
          0,
          0
        ],
        "fingers": [
          0,
          2,
          1,
          1,
          0,
          0
        ],
        "barre": null
      },
      "min7": {
        "frets": [
          0,
          2,
          0,
          0,
          0,
          0
        ],
        "fingers": [
          0,
          1,
          0,
          0,
          0,
          0
        ],
        "barre": null
      },
      "sus4": {
        "frets": [
          0,
          2,
          2,
          2,
          0,
          0
        ],
        "fingers": [
          0,
          1,
          1,
          1,
          0,
          0
        ],
        "barre": {
          "fret": 2,
          "from": 1,
          "to": 3
        }
      },
      "sus2": {
        "frets": [
          0,
          2,
          2,
          4,
          0,
          2
        ],
        "fingers": [
          0,
          1,
          1,
          2,
          0,
          1
        ],
        "barre": {
          "fret": 2,
          "from": 1,
          "to": 5
        }
      },
      "add9": {
        "frets": [
          null,
          null,
          2,
          1,
          0,
          2
        ],
        "fingers": [
          null,
          null,
          2,
          1,
          0,
          2
        ],
        "barre": null
      },
      "dim": {
        "frets": [
          0,
          1,
          2,
          0,
          null,
          null
        ],
        "fingers": [
          0,
          1,
          2,
          0,
          null,
          null
        ],
        "barre": null
      }
    },
    "5": {
      "5": {
        "frets": [
          1,
          3,
          3,
          null,
          null,
          null
        ],
        "fingers": [
          1,
          3,
          3,
          null,
          null,
          null
        ],
        "barre": null
      },
      "7": {
        "frets": [
          1,
          3,
          1,
          2,
          1,
          1
        ],
        "fingers": [
          1,
          3,
          1,
          2,
          1,
          1
        ],
        "barre": {
          "fret": 1,
          "from": 0,
          "to": 5
        }
      },
      "maj": {
        "frets": [
          1,
          3,
          3,
          2,
          1,
          1
        ],
        "fingers": [
          1,
          3,
          3,
          2,
          1,
          1
        ],
        "barre": {
          "fret": 1,
          "from": 0,
          "to": 5
        }
      },
      "min": {
        "frets": [
          1,
          3,
          3,
          1,
          1,
          1
        ],
        "fingers": [
          1,
          2,
          2,
          1,
          1,
          1
        ],
        "barre": {
          "fret": 1,
          "from": 0,
          "to": 5
        }
      },
      "maj7": {
        "frets": [
          1,
          0,
          2,
          2,
          1,
          1
        ],
        "fingers": [
          1,
          0,
          2,
          2,
          1,
          1
        ],
        "barre": {
          "fret": 1,
          "from": 0,
          "to": 5
        }
      },
      "min7": {
        "frets": [
          1,
          3,
          1,
          1,
          1,
          1
        ],
        "fingers": [
          1,
          2,
          1,
          1,
          1,
          1
        ],
        "barre": {
          "fret": 1,
          "from": 0,
          "to": 5
        }
      },
      "sus4": {
        "frets": [
          1,
          3,
          3,
          3,
          1,
          1
        ],
        "fingers": [
          1,
          2,
          2,
          2,
          1,
          1
        ],
        "barre": {
          "fret": 1,
          "from": 0,
          "to": 5
        }
      },
      "sus2": {
        "frets": [
          null,
          null,
          3,
          0,
          1,
          1
        ],
        "fingers": [
          null,
          null,
          3,
          0,
          1,
          1
        ],
        "barre": null
      },
      "add9": {
        "frets": [
          1,
          0,
          3,
          0,
          1,
          1
        ],
        "fingers": [
          1,
          0,
          2,
          0,
          1,
          1
        ],
        "barre": {
          "fret": 1,
          "from": 0,
          "to": 5
        }
      },
      "dim": {
        "frets": [
          1,
          2,
          3,
          1,
          0,
          1
        ],
        "fingers": [
          1,
          2,
          3,
          1,
          0,
          1
        ],
        "barre": {
          "fret": 1,
          "from": 0,
          "to": 5
        }
      }
    },
    "6": {
      "5": {
        "frets": [
          2,
          4,
          4,
          null,
          null,
          null
        ],
        "fingers": [
          1,
          3,
          3,
          null,
          null,
          null
        ],
        "barre": null
      },
      "7": {
        "frets": [
          2,
          1,
          2,
          3,
          2,
          0
        ],
        "fingers": [
          2,
          1,
          2,
          3,
          2,
          0
        ],
        "barre": null
      },
      "maj": {
        "frets": [
          null,
          null,
          4,
          3,
          2,
          2
        ],
        "fingers": [
          null,
          null,
          3,
          2,
          1,
          1
        ],
        "barre": null
      },
      "min": {
        "frets": [
          2,
          0,
          4,
          2,
          2,
          2
        ],
        "fingers": [
          1,
          0,
          2,
          1,
          1,
          1
        ],
        "barre": {
          "fret": 2,
          "from": 0,
          "to": 5
        }
      },
      "maj7": {
        "frets": [
          2,
          1,
          3,
          3,
          2,
          1
        ],
        "fingers": [
          2,
          1,
          3,
          3,
          2,
          1
        ],
        "barre": {
          "fret": 1,
          "from": 1,
          "to": 5
        }
      },
      "min7": {
        "frets": [
          2,
          0,
          2,
          2,
          null,
          null
        ],
        "fingers": [
          1,
          0,
          1,
          1,
          null,
          null
        ],
        "barre": {
          "fret": 2,
          "from": 0,
          "to": 3
        }
      },
      "sus4": {
        "frets": [
          2,
          4,
          4,
          4,
          0,
          2
        ],
        "fingers": [
          1,
          2,
          2,
          2,
          0,
          1
        ],
        "barre": {
          "fret": 2,
          "from": 0,
          "to": 5
        }
      },
      "sus2": {
        "frets": [
          null,
          null,
          4,
          1,
          2,
          2
        ],
        "fingers": [
          null,
          null,
          4,
          1,
          2,
          2
        ],
        "barre": null
      },
      "add9": {
        "frets": [
          2,
          1,
          4,
          1,
          null,
          null
        ],
        "fingers": [
          2,
          1,
          4,
          1,
          null,
          null
        ],
        "barre": null
      },
      "dim": {
        "frets": [
          2,
          0,
          4,
          2,
          1,
          2
        ],
        "fingers": [
          2,
          0,
          4,
          2,
          1,
          2
        ],
        "barre": null
      }
    },
    "7": {
      "5": {
        "frets": [
          null,
          null,
          null,
          0,
          3,
          3
        ],
        "fingers": [
          null,
          null,
          null,
          0,
          1,
          1
        ],
        "barre": null
      },
      "7": {
        "frets": [
          3,
          2,
          0,
          0,
          0,
          1
        ],
        "fingers": [
          3,
          2,
          0,
          0,
          0,
          1
        ],
        "barre": null
      },
      "maj": {
        "frets": [
          3,
          2,
          0,
          0,
          0,
          3
        ],
        "fingers": [
          2,
          1,
          0,
          0,
          0,
          2
        ],
        "barre": null
      },
      "min": {
        "frets": [
          3,
          1,
          0,
          0,
          null,
          null
        ],
        "fingers": [
          3,
          1,
          0,
          0,
          null,
          null
        ],
        "barre": null
      },
      "maj7": {
        "frets": [
          3,
          2,
          0,
          0,
          0,
          2
        ],
        "fingers": [
          2,
          1,
          0,
          0,
          0,
          1
        ],
        "barre": {
          "fret": 2,
          "from": 1,
          "to": 5
        }
      },
      "min7": {
        "frets": [
          3,
          5,
          3,
          3,
          3,
          3
        ],
        "fingers": [
          1,
          2,
          1,
          1,
          1,
          1
        ],
        "barre": {
          "fret": 3,
          "from": 0,
          "to": 5
        }
      },
      "sus4": {
        "frets": [
          3,
          3,
          0,
          0,
          1,
          null
        ],
        "fingers": [
          3,
          3,
          0,
          0,
          1,
          null
        ],
        "barre": null
      },
      "sus2": {
        "frets": [
          3,
          0,
          0,
          2,
          null,
          null
        ],
        "fingers": [
          2,
          0,
          0,
          1,
          null,
          null
        ],
        "barre": null
      },
      "add9": {
        "frets": [
          3,
          2,
          0,
          2,
          null,
          null
        ],
        "fingers": [
          2,
          1,
          0,
          1,
          null,
          null
        ],
        "barre": null
      },
      "dim": {
        "frets": [
          null,
          null,
          5,
          3,
          2,
          3
        ],
        "fingers": [
          null,
          null,
          4,
          2,
          1,
          2
        ],
        "barre": null
      }
    },
    "8": {
      "5": {
        "frets": [
          null,
          null,
          null,
          1,
          4,
          4
        ],
        "fingers": [
          null,
          null,
          null,
          1,
          4,
          4
        ],
        "barre": null
      },
      "7": {
        "frets": [
          4,
          3,
          4,
          1,
          1,
          null
        ],
        "fingers": [
          4,
          3,
          4,
          1,
          1,
          null
        ],
        "barre": null
      },
      "maj": {
        "frets": [
          4,
          3,
          1,
          1,
          1,
          null
        ],
        "fingers": [
          3,
          2,
          1,
          1,
          1,
          null
        ],
        "barre": {
          "fret": 1,
          "from": 2,
          "to": 4
        }
      },
      "min": {
        "frets": [
          4,
          2,
          1,
          1,
          0,
          null
        ],
        "fingers": [
          4,
          2,
          1,
          1,
          0,
          null
        ],
        "barre": null
      },
      "maj7": {
        "frets": [
          4,
          3,
          1,
          0,
          1,
          null
        ],
        "fingers": [
          4,
          3,
          1,
          0,
          1,
          null
        ],
        "barre": null
      },
      "min7": {
        "frets": [
          4,
          2,
          1,
          1,
          0,
          2
        ],
        "fingers": [
          4,
          2,
          1,
          1,
          0,
          2
        ],
        "barre": null
      },
      "sus4": {
        "frets": [
          4,
          4,
          1,
          1,
          2,
          null
        ],
        "fingers": [
          4,
          4,
          1,
          1,
          2,
          null
        ],
        "barre": null
      },
      "sus2": {
        "frets": [
          4,
          1,
          1,
          1,
          null,
          null
        ],
        "fingers": [
          2,
          1,
          1,
          1,
          null,
          null
        ],
        "barre": {
          "fret": 1,
          "from": 1,
          "to": 3
        }
      },
      "add9": {
        "frets": [
          4,
          1,
          1,
          1,
          1,
          null
        ],
        "fingers": [
          2,
          1,
          1,
          1,
          1,
          null
        ],
        "barre": {
          "fret": 1,
          "from": 1,
          "to": 4
        }
      },
      "dim": {
        "frets": [
          4,
          2,
          0,
          1,
          null,
          null
        ],
        "fingers": [
          4,
          2,
          0,
          1,
          null,
          null
        ],
        "barre": null
      }
    },
    "9": {
      "5": {
        "frets": [
          null,
          0,
          2,
          2,
          null,
          null
        ],
        "fingers": [
          null,
          0,
          1,
          1,
          null,
          null
        ],
        "barre": null
      },
      "7": {
        "frets": [
          null,
          0,
          2,
          0,
          2,
          0
        ],
        "fingers": [
          null,
          0,
          1,
          0,
          1,
          0
        ],
        "barre": null
      },
      "maj": {
        "frets": [
          null,
          0,
          2,
          2,
          2,
          0
        ],
        "fingers": [
          null,
          0,
          1,
          1,
          1,
          0
        ],
        "barre": {
          "fret": 2,
          "from": 2,
          "to": 4
        }
      },
      "min": {
        "frets": [
          null,
          0,
          2,
          2,
          1,
          0
        ],
        "fingers": [
          null,
          0,
          2,
          2,
          1,
          0
        ],
        "barre": null
      },
      "maj7": {
        "frets": [
          null,
          0,
          2,
          1,
          2,
          0
        ],
        "fingers": [
          null,
          0,
          2,
          1,
          2,
          0
        ],
        "barre": null
      },
      "min7": {
        "frets": [
          null,
          0,
          2,
          0,
          1,
          0
        ],
        "fingers": [
          null,
          0,
          2,
          0,
          1,
          0
        ],
        "barre": null
      },
      "sus4": {
        "frets": [
          null,
          0,
          2,
          2,
          3,
          0
        ],
        "fingers": [
          null,
          0,
          1,
          1,
          2,
          0
        ],
        "barre": null
      },
      "sus2": {
        "frets": [
          null,
          0,
          2,
          2,
          0,
          null
        ],
        "fingers": [
          null,
          0,
          1,
          1,
          0,
          null
        ],
        "barre": null
      },
      "add9": {
        "frets": [
          null,
          0,
          2,
          4,
          2,
          0
        ],
        "fingers": [
          null,
          0,
          1,
          3,
          1,
          0
        ],
        "barre": null
      },
      "dim": {
        "frets": [
          null,
          0,
          1,
          2,
          1,
          null
        ],
        "fingers": [
          null,
          0,
          1,
          2,
          1,
          null
        ],
        "barre": null
      }
    },
    "10": {
      "5": {
        "frets": [
          null,
          1,
          3,
          3,
          null,
          null
        ],
        "fingers": [
          null,
          1,
          3,
          3,
          null,
          null
        ],
        "barre": null
      },
      "7": {
        "frets": [
          null,
          1,
          0,
          1,
          3,
          1
        ],
        "fingers": [
          null,
          1,
          0,
          1,
          2,
          1
        ],
        "barre": {
          "fret": 1,
          "from": 1,
          "to": 5
        }
      },
      "maj": {
        "frets": [
          null,
          1,
          0,
          3,
          3,
          1
        ],
        "fingers": [
          null,
          1,
          0,
          2,
          2,
          1
        ],
        "barre": {
          "fret": 1,
          "from": 1,
          "to": 5
        }
      },
      "min": {
        "frets": [
          null,
          1,
          3,
          3,
          2,
          1
        ],
        "fingers": [
          null,
          1,
          3,
          3,
          2,
          1
        ],
        "barre": {
          "fret": 1,
          "from": 1,
          "to": 5
        }
      },
      "maj7": {
        "frets": [
          null,
          1,
          0,
          2,
          3,
          1
        ],
        "fingers": [
          null,
          1,
          0,
          2,
          3,
          1
        ],
        "barre": {
          "fret": 1,
          "from": 1,
          "to": 5
        }
      },
      "min7": {
        "frets": [
          null,
          1,
          3,
          1,
          2,
          1
        ],
        "fingers": [
          null,
          1,
          3,
          1,
          2,
          1
        ],
        "barre": {
          "fret": 1,
          "from": 1,
          "to": 5
        }
      },
      "sus4": {
        "frets": [
          null,
          1,
          1,
          3,
          4,
          1
        ],
        "fingers": [
          null,
          1,
          1,
          2,
          3,
          1
        ],
        "barre": {
          "fret": 1,
          "from": 1,
          "to": 5
        }
      },
      "sus2": {
        "frets": [
          null,
          1,
          3,
          3,
          1,
          1
        ],
        "fingers": [
          null,
          1,
          2,
          2,
          1,
          1
        ],
        "barre": {
          "fret": 1,
          "from": 1,
          "to": 5
        }
      },
      "add9": {
        "frets": [
          null,
          1,
          0,
          3,
          1,
          1
        ],
        "fingers": [
          null,
          1,
          0,
          2,
          1,
          1
        ],
        "barre": {
          "fret": 1,
          "from": 1,
          "to": 5
        }
      },
      "dim": {
        "frets": [
          null,
          1,
          2,
          3,
          2,
          0
        ],
        "fingers": [
          null,
          1,
          2,
          3,
          2,
          0
        ],
        "barre": null
      }
    },
    "11": {
      "5": {
        "frets": [
          null,
          null,
          null,
          4,
          0,
          2
        ],
        "fingers": [
          null,
          null,
          null,
          3,
          0,
          1
        ],
        "barre": null
      },
      "7": {
        "frets": [
          null,
          2,
          1,
          2,
          0,
          2
        ],
        "fingers": [
          null,
          2,
          1,
          2,
          0,
          2
        ],
        "barre": null
      },
      "maj": {
        "frets": [
          null,
          2,
          4,
          4,
          4,
          2
        ],
        "fingers": [
          null,
          1,
          2,
          2,
          2,
          1
        ],
        "barre": {
          "fret": 2,
          "from": 1,
          "to": 5
        }
      },
      "min": {
        "frets": [
          null,
          2,
          4,
          4,
          3,
          2
        ],
        "fingers": [
          null,
          1,
          3,
          3,
          2,
          1
        ],
        "barre": {
          "fret": 2,
          "from": 1,
          "to": 5
        }
      },
      "maj7": {
        "frets": [
          null,
          2,
          4,
          3,
          4,
          2
        ],
        "fingers": [
          null,
          1,
          3,
          2,
          3,
          1
        ],
        "barre": {
          "fret": 2,
          "from": 1,
          "to": 5
        }
      },
      "min7": {
        "frets": [
          null,
          2,
          4,
          2,
          3,
          2
        ],
        "fingers": [
          null,
          1,
          3,
          1,
          2,
          1
        ],
        "barre": {
          "fret": 2,
          "from": 1,
          "to": 5
        }
      },
      "sus4": {
        "frets": [
          null,
          2,
          4,
          4,
          5,
          2
        ],
        "fingers": [
          null,
          1,
          2,
          2,
          3,
          1
        ],
        "barre": {
          "fret": 2,
          "from": 1,
          "to": 5
        }
      },
      "sus2": {
        "frets": [
          null,
          2,
          4,
          4,
          2,
          2
        ],
        "fingers": [
          null,
          1,
          2,
          2,
          1,
          1
        ],
        "barre": {
          "fret": 2,
          "from": 1,
          "to": 5
        }
      },
      "add9": {
        "frets": [
          null,
          2,
          1,
          4,
          2,
          2
        ],
        "fingers": [
          null,
          2,
          1,
          4,
          2,
          2
        ],
        "barre": null
      },
      "dim": {
        "frets": [
          null,
          2,
          0,
          4,
          0,
          1
        ],
        "fingers": [
          null,
          2,
          0,
          4,
          0,
          1
        ],
        "barre": null
      }
    }
  },
  "SAMPLE_MAPS": {
    "piano": {
      "24": "C1.mp3",
      "25": "Cs1.mp3",
      "26": "D1.mp3",
      "27": "Ds1.mp3",
      "28": "E1.mp3",
      "29": "F1.mp3",
      "30": "Fs1.mp3",
      "31": "G1.mp3",
      "32": "Gs1.mp3",
      "33": "A1.mp3",
      "34": "As1.mp3",
      "35": "B1.mp3",
      "36": "C2.mp3",
      "37": "Cs2.mp3",
      "38": "D2.mp3",
      "39": "Ds2.mp3",
      "40": "E2.mp3",
      "41": "F2.mp3",
      "42": "Fs2.mp3",
      "43": "G2.mp3",
      "44": "Gs2.mp3",
      "45": "A2.mp3",
      "46": "As2.mp3",
      "47": "B2.mp3",
      "48": "C3.mp3",
      "49": "Cs3.mp3",
      "50": "D3.mp3",
      "51": "Ds3.mp3",
      "52": "E3.mp3",
      "53": "F3.mp3",
      "54": "Fs3.mp3",
      "55": "G3.mp3",
      "56": "Gs3.mp3",
      "57": "A3.mp3",
      "58": "As3.mp3",
      "59": "B3.mp3",
      "60": "C4.mp3",
      "61": "Cs4.mp3",
      "62": "D4.mp3",
      "63": "Ds4.mp3",
      "64": "E4.mp3",
      "65": "F4.mp3",
      "66": "Fs4.mp3",
      "67": "G4.mp3",
      "68": "Gs4.mp3",
      "69": "A4.mp3",
      "70": "As4.mp3",
      "71": "B4.mp3",
      "72": "C5.mp3",
      "73": "Cs5.mp3",
      "74": "D5.mp3",
      "75": "Ds5.mp3",
      "76": "E5.mp3",
      "77": "F5.mp3",
      "78": "Fs5.mp3",
      "79": "G5.mp3",
      "80": "Gs5.mp3",
      "81": "A5.mp3",
      "82": "As5.mp3",
      "83": "B5.mp3",
      "84": "C6.mp3",
      "85": "Cs6.mp3",
      "86": "D6.mp3",
      "87": "Ds6.mp3",
      "88": "E6.mp3",
      "89": "F6.mp3",
      "90": "Fs6.mp3",
      "91": "G6.mp3",
      "92": "Gs6.mp3",
      "93": "A6.mp3",
      "94": "As6.mp3",
      "95": "B6.mp3",
      "96": "C7.mp3",
      "97": "Cs7.mp3",
      "98": "D7.mp3",
      "99": "Ds7.mp3",
      "100": "E7.mp3",
      "101": "F7.mp3",
      "102": "Fs7.mp3",
      "103": "G7.mp3",
      "104": "Gs7.mp3",
      "105": "A7.mp3",
      "106": "As7.mp3",
      "107": "B7.mp3",
      "108": "C8.mp3"
    },
    "guitar-acoustic": {
      "38": "D2.mp3",
      "39": "Ds2.mp3",
      "40": "E2.mp3",
      "41": "F2.mp3",
      "42": "Fs2.mp3",
      "43": "G2.mp3",
      "44": "Gs2.mp3",
      "45": "A2.mp3",
      "46": "As2.mp3",
      "47": "B2.mp3",
      "48": "C3.mp3",
      "49": "Cs3.mp3",
      "50": "D3.mp3",
      "51": "Ds3.mp3",
      "52": "E3.mp3",
      "53": "F3.mp3",
      "54": "Fs3.mp3",
      "55": "G3.mp3",
      "56": "Gs3.mp3",
      "57": "A3.mp3",
      "58": "As3.mp3",
      "59": "B3.mp3",
      "60": "C4.mp3",
      "61": "Cs4.mp3",
      "62": "D4.mp3",
      "63": "Ds4.mp3",
      "64": "E4.mp3",
      "65": "F4.mp3",
      "66": "Fs4.mp3",
      "67": "G4.mp3",
      "68": "Gs4.mp3",
      "69": "A4.mp3",
      "70": "As4.mp3",
      "71": "B4.mp3",
      "72": "C5.mp3",
      "73": "Cs5.mp3",
      "74": "D5.mp3"
    },
    "guitar-nylon": {
      "38": "D2.mp3",
      "40": "E2.mp3",
      "42": "Fs2.mp3",
      "44": "Gs2.mp3",
      "45": "A2.mp3",
      "47": "B2.mp3",
      "49": "Cs3.mp3",
      "50": "D3.mp3",
      "52": "E3.mp3",
      "54": "Fs3.mp3",
      "55": "G3.mp3",
      "57": "A3.mp3",
      "59": "B3.mp3",
      "61": "Cs4.mp3",
      "63": "Ds4.mp3",
      "64": "E4.mp3",
      "66": "Fs4.mp3",
      "68": "Gs4.mp3",
      "69": "A4.mp3",
      "71": "B4.mp3",
      "73": "Cs5.mp3",
      "74": "D5.mp3",
      "76": "E5.mp3",
      "78": "Fs5.mp3",
      "79": "G5.mp3",
      "80": "Gs5.mp3",
      "81": "A5.mp3",
      "82": "As5.mp3"
    },
    "guitar-electric": {
      "37": "Cs2.mp3",
      "40": "E2.mp3",
      "42": "Fs2.mp3",
      "45": "A2.mp3",
      "48": "C3.mp3",
      "51": "Ds3.mp3",
      "54": "Fs3.mp3",
      "57": "A3.mp3",
      "60": "C4.mp3",
      "63": "Ds4.mp3",
      "66": "Fs4.mp3",
      "69": "A4.mp3",
      "72": "C5.mp3",
      "75": "Ds5.mp3",
      "78": "Fs5.mp3",
      "81": "A5.mp3",
      "84": "C6.mp3"
    }
  },
  "PIANO_PRESETS": [
    {
      "id": "grand",
      "label": "音乐厅三角钢琴",
      "sub": "Concert Grand",
      "filter": 18500,
      "chorus": 0,
      "tremolo": 0,
      "attack": 0.002,
      "release": 1.55,
      "reverb": 0.34,
      "delay": 0.05,
      "gain": 0.82
    },
    {
      "id": "warm",
      "label": "柔光暖音钢琴",
      "sub": "Warm Felt",
      "filter": 4100,
      "chorus": 0.15,
      "tremolo": 0,
      "attack": 0.012,
      "release": 2.1,
      "reverb": 0.52,
      "delay": 0.2,
      "gain": 0.9
    },
    {
      "id": "ep",
      "label": "复古电钢琴",
      "sub": "Vintage EP",
      "filter": 6400,
      "chorus": 0.42,
      "tremolo": 0.5,
      "attack": 0.004,
      "release": 0.85,
      "reverb": 0.3,
      "delay": 0.28,
      "gain": 0.78
    }
  ],
  "GUITAR_PRESETS": [
    {
      "id": "acoustic",
      "sampleKey": "guitar-acoustic",
      "label": "钢弦民谣吉他",
      "sub": "Acoustic Steel",
      "filter": 12500,
      "dist": 0,
      "chorus": 0,
      "release": 0.2,
      "reverb": 0.27,
      "delay": 0.04,
      "gain": 0.95
    },
    {
      "id": "nylon",
      "sampleKey": "guitar-nylon",
      "label": "尼龙古典吉他",
      "sub": "Classical Nylon",
      "filter": 9200,
      "dist": 0,
      "chorus": 0.06,
      "release": 0.26,
      "reverb": 0.33,
      "delay": 0.05,
      "gain": 1.05
    },
    {
      "id": "clean",
      "sampleKey": "guitar-electric",
      "label": "清音电吉他",
      "sub": "Clean Electric",
      "filter": 7400,
      "dist": 0,
      "chorus": 0.26,
      "release": 0.42,
      "reverb": 0.36,
      "delay": 0.3,
      "gain": 0.95
    },
    {
      "id": "rock",
      "sampleKey": "guitar-electric",
      "label": "过载摇滚吉他",
      "sub": "Overdrive Lead",
      "filter": 4700,
      "dist": 0.78,
      "chorus": 0,
      "release": 0.9,
      "reverb": 0.22,
      "delay": 0.18,
      "gain": 0.62
    }
  ],
  "PROGRESSIONS": [
    {
      "id": "canon",
      "name": "卡农进行",
      "tag": "经典治愈",
      "chords": [
        [
          "C",
          "maj"
        ],
        [
          "G",
          "maj"
        ],
        [
          "A",
          "min"
        ],
        [
          "E",
          "min"
        ],
        [
          "F",
          "maj"
        ],
        [
          "C",
          "maj"
        ],
        [
          "F",
          "maj"
        ],
        [
          "G",
          "maj"
        ]
      ]
    },
    {
      "id": "pop4536",
      "name": "4536251 万能流行",
      "tag": "华语金曲",
      "chords": [
        [
          "F",
          "maj"
        ],
        [
          "G",
          "maj"
        ],
        [
          "E",
          "min"
        ],
        [
          "A",
          "min"
        ],
        [
          "D",
          "min"
        ],
        [
          "G",
          "maj"
        ],
        [
          "C",
          "maj"
        ],
        [
          "C",
          "maj"
        ]
      ]
    },
    {
      "id": "summer",
      "name": "清新夏日",
      "tag": "清爽明快",
      "chords": [
        [
          "C",
          "maj"
        ],
        [
          "G",
          "maj"
        ],
        [
          "A",
          "min"
        ],
        [
          "F",
          "maj"
        ]
      ]
    },
    {
      "id": "balladMinor",
      "name": "抒情小调",
      "tag": "深情叙事",
      "chords": [
        [
          "A",
          "min"
        ],
        [
          "F",
          "maj"
        ],
        [
          "C",
          "maj"
        ],
        [
          "G",
          "maj"
        ]
      ]
    },
    {
      "id": "rock",
      "name": "摇滚力量",
      "tag": "强力五和弦",
      "chords": [
        [
          "E",
          "5"
        ],
        [
          "B",
          "5"
        ],
        [
          "G",
          "5"
        ],
        [
          "A",
          "5"
        ]
      ]
    },
    {
      "id": "jazz",
      "name": "爵士微醺 II-V-I",
      "tag": "复古浪漫",
      "chords": [
        [
          "D",
          "min7"
        ],
        [
          "G",
          "7"
        ],
        [
          "C",
          "maj7"
        ],
        [
          "A",
          "7"
        ],
        [
          "D",
          "min7"
        ],
        [
          "G",
          "7"
        ],
        [
          "C",
          "maj7"
        ],
        [
          "C",
          "maj7"
        ]
      ]
    }
  ],
  "QUICK_CHORDS": [
    [
      "C",
      "maj"
    ],
    [
      "G",
      "maj"
    ],
    [
      "A",
      "min"
    ],
    [
      "E",
      "min"
    ],
    [
      "F",
      "maj"
    ],
    [
      "D",
      "maj"
    ]
  ],
  "RHYTHM_PATTERNS": [
    {
      "id": "folk",
      "name": "民谣扫弦",
      "sub": "下 · 下上 · 上下上",
      "kind": "strum",
      "events": [
        {
          "s": 0,
          "type": "strum",
          "dir": 1,
          "vel": 0.92,
          "spread": 1
        },
        {
          "s": 4,
          "type": "strum",
          "dir": 1,
          "vel": 0.74,
          "spread": 1
        },
        {
          "s": 6,
          "type": "strum",
          "dir": -1,
          "vel": 0.62,
          "spread": 0.85
        },
        {
          "s": 10,
          "type": "strum",
          "dir": -1,
          "vel": 0.66,
          "spread": 0.85
        },
        {
          "s": 12,
          "type": "strum",
          "dir": 1,
          "vel": 0.84,
          "spread": 1
        },
        {
          "s": 14,
          "type": "strum",
          "dir": -1,
          "vel": 0.68,
          "spread": 0.9
        }
      ]
    },
    {
      "id": "rock16",
      "name": "摇滚 16 分",
      "sub": "密集驱动扫弦",
      "kind": "strum",
      "events": [
        {
          "s": 0,
          "type": "strum",
          "dir": 1,
          "vel": 0.95,
          "spread": 0.65
        },
        {
          "s": 2,
          "type": "strum",
          "dir": 1,
          "vel": 0.62,
          "spread": 0.6
        },
        {
          "s": 4,
          "type": "strum",
          "dir": -1,
          "vel": 0.7,
          "spread": 0.55
        },
        {
          "s": 6,
          "type": "strum",
          "dir": 1,
          "vel": 0.88,
          "spread": 0.6
        },
        {
          "s": 8,
          "type": "strum",
          "dir": 1,
          "vel": 0.88,
          "spread": 0.65
        },
        {
          "s": 10,
          "type": "strum",
          "dir": -1,
          "vel": 0.68,
          "spread": 0.55
        },
        {
          "s": 12,
          "type": "strum",
          "dir": 1,
          "vel": 0.85,
          "spread": 0.6
        },
        {
          "s": 14,
          "type": "strum",
          "dir": -1,
          "vel": 0.76,
          "spread": 0.55
        }
      ]
    },
    {
      "id": "ballad",
      "name": "慢摇抒情",
      "sub": "宽广延音扫弦",
      "kind": "strum",
      "events": [
        {
          "s": 0,
          "type": "strum",
          "dir": 1,
          "vel": 0.86,
          "spread": 1.5
        },
        {
          "s": 6,
          "type": "strum",
          "dir": -1,
          "vel": 0.5,
          "spread": 1
        },
        {
          "s": 8,
          "type": "strum",
          "dir": 1,
          "vel": 0.74,
          "spread": 1.3
        },
        {
          "s": 14,
          "type": "strum",
          "dir": -1,
          "vel": 0.52,
          "spread": 1
        }
      ]
    },
    {
      "id": "arp5323",
      "name": "分解 53231323",
      "sub": "经典指弹套路",
      "kind": "pluck",
      "nums": [
        "bass",
        3,
        2,
        3,
        1,
        3,
        2,
        3
      ],
      "vel": [
        0.85,
        0.62,
        0.68,
        0.62,
        0.76,
        0.62,
        0.68,
        0.62
      ]
    },
    {
      "id": "fingerWave",
      "name": "指弹波浪琶音",
      "sub": "温柔分解流动",
      "kind": "pluck",
      "nums": [
        "bass",
        4,
        3,
        2,
        1,
        2,
        3,
        2
      ],
      "vel": [
        0.85,
        0.65,
        0.72,
        0.68,
        0.8,
        0.66,
        0.72,
        0.64
      ]
    }
  ],
  "DEMO_SONGS": [
    {
      "id": "canon",
      "title": "卡农 Canon in D",
      "subtitle": "帕赫贝尔 · 巴洛克经典",
      "level": "进阶",
      "bpm": 78,
      "keyHint": "D 大调",
      "melody": [
        {
          "midi": 78,
          "beats": 2,
          "start": 0
        },
        {
          "midi": 76,
          "beats": 2,
          "start": 2
        },
        {
          "midi": 74,
          "beats": 2,
          "start": 4
        },
        {
          "midi": 73,
          "beats": 2,
          "start": 6
        },
        {
          "midi": 71,
          "beats": 2,
          "start": 8
        },
        {
          "midi": 69,
          "beats": 2,
          "start": 10
        },
        {
          "midi": 71,
          "beats": 2,
          "start": 12
        },
        {
          "midi": 73,
          "beats": 2,
          "start": 14
        },
        {
          "midi": 74,
          "beats": 2,
          "start": 16
        },
        {
          "midi": 73,
          "beats": 2,
          "start": 18
        },
        {
          "midi": 71,
          "beats": 2,
          "start": 20
        },
        {
          "midi": 69,
          "beats": 2,
          "start": 22
        },
        {
          "midi": 67,
          "beats": 2,
          "start": 24
        },
        {
          "midi": 66,
          "beats": 2,
          "start": 26
        },
        {
          "midi": 67,
          "beats": 2,
          "start": 28
        },
        {
          "midi": 64,
          "beats": 2,
          "start": 30
        },
        {
          "midi": 62,
          "beats": 1,
          "start": 32
        },
        {
          "midi": 66,
          "beats": 1,
          "start": 33
        },
        {
          "midi": 69,
          "beats": 1,
          "start": 34
        },
        {
          "midi": 67,
          "beats": 1,
          "start": 35
        },
        {
          "midi": 66,
          "beats": 1,
          "start": 36
        },
        {
          "midi": 62,
          "beats": 1,
          "start": 37
        },
        {
          "midi": 66,
          "beats": 1,
          "start": 38
        },
        {
          "midi": 64,
          "beats": 1,
          "start": 39
        },
        {
          "midi": 62,
          "beats": 1,
          "start": 40
        },
        {
          "midi": 59,
          "beats": 1,
          "start": 41
        },
        {
          "midi": 62,
          "beats": 1,
          "start": 42
        },
        {
          "midi": 66,
          "beats": 1,
          "start": 43
        },
        {
          "midi": 67,
          "beats": 1,
          "start": 44
        },
        {
          "midi": 71,
          "beats": 1,
          "start": 45
        },
        {
          "midi": 69,
          "beats": 1,
          "start": 46
        },
        {
          "midi": 67,
          "beats": 1,
          "start": 47
        },
        {
          "midi": 66,
          "beats": 1,
          "start": 48
        },
        {
          "midi": 67,
          "beats": 1,
          "start": 49
        },
        {
          "midi": 69,
          "beats": 1,
          "start": 50
        },
        {
          "midi": 71,
          "beats": 1,
          "start": 51
        },
        {
          "midi": 73,
          "beats": 1,
          "start": 52
        },
        {
          "midi": 74,
          "beats": 1,
          "start": 53
        },
        {
          "midi": 76,
          "beats": 1,
          "start": 54
        },
        {
          "midi": 73,
          "beats": 1,
          "start": 55
        },
        {
          "midi": 74,
          "beats": 4,
          "start": 56
        },
        {
          "midi": 0,
          "beats": 4,
          "start": 60
        }
      ],
      "backing": [
        {
          "start": 0,
          "root": 2,
          "quality": "maj",
          "beats": 4
        },
        {
          "start": 4,
          "root": 9,
          "quality": "maj",
          "beats": 4
        },
        {
          "start": 8,
          "root": 11,
          "quality": "min",
          "beats": 4
        },
        {
          "start": 12,
          "root": 6,
          "quality": "min",
          "beats": 4
        },
        {
          "start": 16,
          "root": 7,
          "quality": "maj",
          "beats": 4
        },
        {
          "start": 20,
          "root": 2,
          "quality": "maj",
          "beats": 4
        },
        {
          "start": 24,
          "root": 7,
          "quality": "maj",
          "beats": 4
        },
        {
          "start": 28,
          "root": 9,
          "quality": "maj",
          "beats": 4
        },
        {
          "start": 32,
          "root": 2,
          "quality": "maj",
          "beats": 2
        },
        {
          "start": 34,
          "root": 6,
          "quality": "min",
          "beats": 2
        },
        {
          "start": 36,
          "root": 7,
          "quality": "maj",
          "beats": 2
        },
        {
          "start": 38,
          "root": 2,
          "quality": "maj",
          "beats": 2
        },
        {
          "start": 40,
          "root": 7,
          "quality": "maj",
          "beats": 2
        },
        {
          "start": 42,
          "root": 9,
          "quality": "maj",
          "beats": 2
        },
        {
          "start": 44,
          "root": 2,
          "quality": "maj",
          "beats": 4
        },
        {
          "start": 48,
          "root": 7,
          "quality": "maj",
          "beats": 4
        },
        {
          "start": 52,
          "root": 9,
          "quality": "maj",
          "beats": 4
        },
        {
          "start": 56,
          "root": 2,
          "quality": "maj",
          "beats": 4
        }
      ]
    },
    {
      "id": "elise",
      "title": "致爱丽丝 Für Elise",
      "subtitle": "贝多芬 · 钢琴小品",
      "level": "入门",
      "bpm": 112,
      "keyHint": "A 小调",
      "melody": [
        {
          "midi": 76,
          "beats": 0.5,
          "start": 0
        },
        {
          "midi": 75,
          "beats": 0.5,
          "start": 0.5
        },
        {
          "midi": 76,
          "beats": 0.5,
          "start": 1
        },
        {
          "midi": 75,
          "beats": 0.5,
          "start": 1.5
        },
        {
          "midi": 76,
          "beats": 0.5,
          "start": 2
        },
        {
          "midi": 71,
          "beats": 0.5,
          "start": 2.5
        },
        {
          "midi": 74,
          "beats": 0.5,
          "start": 3
        },
        {
          "midi": 72,
          "beats": 0.5,
          "start": 3.5
        },
        {
          "midi": 69,
          "beats": 1,
          "start": 4
        },
        {
          "midi": 0,
          "beats": 0.5,
          "start": 5
        },
        {
          "midi": 60,
          "beats": 0.5,
          "start": 5.5
        },
        {
          "midi": 64,
          "beats": 0.5,
          "start": 6
        },
        {
          "midi": 69,
          "beats": 0.5,
          "start": 6.5
        },
        {
          "midi": 71,
          "beats": 1,
          "start": 7
        },
        {
          "midi": 0,
          "beats": 0.5,
          "start": 8
        },
        {
          "midi": 64,
          "beats": 0.5,
          "start": 8.5
        },
        {
          "midi": 68,
          "beats": 0.5,
          "start": 9
        },
        {
          "midi": 71,
          "beats": 0.5,
          "start": 9.5
        },
        {
          "midi": 72,
          "beats": 1,
          "start": 10
        },
        {
          "midi": 0,
          "beats": 0.5,
          "start": 11
        },
        {
          "midi": 64,
          "beats": 0.5,
          "start": 11.5
        },
        {
          "midi": 76,
          "beats": 0.5,
          "start": 12
        },
        {
          "midi": 75,
          "beats": 0.5,
          "start": 12.5
        },
        {
          "midi": 76,
          "beats": 0.5,
          "start": 13
        },
        {
          "midi": 75,
          "beats": 0.5,
          "start": 13.5
        },
        {
          "midi": 76,
          "beats": 0.5,
          "start": 14
        },
        {
          "midi": 71,
          "beats": 0.5,
          "start": 14.5
        },
        {
          "midi": 74,
          "beats": 0.5,
          "start": 15
        },
        {
          "midi": 72,
          "beats": 0.5,
          "start": 15.5
        },
        {
          "midi": 69,
          "beats": 1,
          "start": 16
        },
        {
          "midi": 0,
          "beats": 0.5,
          "start": 17
        },
        {
          "midi": 60,
          "beats": 0.5,
          "start": 17.5
        },
        {
          "midi": 64,
          "beats": 0.5,
          "start": 18
        },
        {
          "midi": 69,
          "beats": 0.5,
          "start": 18.5
        },
        {
          "midi": 71,
          "beats": 1,
          "start": 19
        },
        {
          "midi": 0,
          "beats": 0.5,
          "start": 20
        },
        {
          "midi": 64,
          "beats": 0.5,
          "start": 20.5
        },
        {
          "midi": 72,
          "beats": 0.5,
          "start": 21
        },
        {
          "midi": 71,
          "beats": 0.5,
          "start": 21.5
        },
        {
          "midi": 69,
          "beats": 2,
          "start": 22
        }
      ],
      "backing": [
        {
          "start": 0,
          "root": 9,
          "quality": "min",
          "beats": 6
        },
        {
          "start": 6,
          "root": 4,
          "quality": "7",
          "beats": 4
        },
        {
          "start": 10,
          "root": 0,
          "quality": "maj",
          "beats": 4
        },
        {
          "start": 14,
          "root": 9,
          "quality": "min",
          "beats": 8
        },
        {
          "start": 22,
          "root": 4,
          "quality": "7",
          "beats": 4
        },
        {
          "start": 26,
          "root": 0,
          "quality": "maj",
          "beats": 4
        },
        {
          "start": 30,
          "root": 9,
          "quality": "min",
          "beats": 6
        }
      ]
    },
    {
      "id": "twinkle",
      "title": "小星星 Twinkle Twinkle",
      "subtitle": "法国民谣 · 初学必练",
      "level": "轻松",
      "bpm": 100,
      "keyHint": "C 大调",
      "melody": [
        {
          "midi": 60,
          "beats": 1,
          "start": 0
        },
        {
          "midi": 60,
          "beats": 1,
          "start": 1
        },
        {
          "midi": 67,
          "beats": 1,
          "start": 2
        },
        {
          "midi": 67,
          "beats": 1,
          "start": 3
        },
        {
          "midi": 69,
          "beats": 1,
          "start": 4
        },
        {
          "midi": 69,
          "beats": 1,
          "start": 5
        },
        {
          "midi": 67,
          "beats": 2,
          "start": 6
        },
        {
          "midi": 65,
          "beats": 1,
          "start": 8
        },
        {
          "midi": 65,
          "beats": 1,
          "start": 9
        },
        {
          "midi": 64,
          "beats": 1,
          "start": 10
        },
        {
          "midi": 64,
          "beats": 1,
          "start": 11
        },
        {
          "midi": 62,
          "beats": 1,
          "start": 12
        },
        {
          "midi": 62,
          "beats": 1,
          "start": 13
        },
        {
          "midi": 60,
          "beats": 2,
          "start": 14
        },
        {
          "midi": 67,
          "beats": 1,
          "start": 16
        },
        {
          "midi": 67,
          "beats": 1,
          "start": 17
        },
        {
          "midi": 65,
          "beats": 1,
          "start": 18
        },
        {
          "midi": 65,
          "beats": 1,
          "start": 19
        },
        {
          "midi": 64,
          "beats": 1,
          "start": 20
        },
        {
          "midi": 64,
          "beats": 1,
          "start": 21
        },
        {
          "midi": 62,
          "beats": 2,
          "start": 22
        },
        {
          "midi": 67,
          "beats": 1,
          "start": 24
        },
        {
          "midi": 67,
          "beats": 1,
          "start": 25
        },
        {
          "midi": 65,
          "beats": 1,
          "start": 26
        },
        {
          "midi": 65,
          "beats": 1,
          "start": 27
        },
        {
          "midi": 64,
          "beats": 1,
          "start": 28
        },
        {
          "midi": 64,
          "beats": 1,
          "start": 29
        },
        {
          "midi": 62,
          "beats": 2,
          "start": 30
        },
        {
          "midi": 60,
          "beats": 1,
          "start": 32
        },
        {
          "midi": 60,
          "beats": 1,
          "start": 33
        },
        {
          "midi": 67,
          "beats": 1,
          "start": 34
        },
        {
          "midi": 67,
          "beats": 1,
          "start": 35
        },
        {
          "midi": 69,
          "beats": 1,
          "start": 36
        },
        {
          "midi": 69,
          "beats": 1,
          "start": 37
        },
        {
          "midi": 67,
          "beats": 2,
          "start": 38
        },
        {
          "midi": 65,
          "beats": 1,
          "start": 40
        },
        {
          "midi": 65,
          "beats": 1,
          "start": 41
        },
        {
          "midi": 64,
          "beats": 1,
          "start": 42
        },
        {
          "midi": 64,
          "beats": 1,
          "start": 43
        },
        {
          "midi": 62,
          "beats": 1,
          "start": 44
        },
        {
          "midi": 62,
          "beats": 1,
          "start": 45
        },
        {
          "midi": 60,
          "beats": 2,
          "start": 46
        }
      ],
      "backing": [
        {
          "start": 0,
          "root": 0,
          "quality": "maj",
          "beats": 4
        },
        {
          "start": 4,
          "root": 5,
          "quality": "maj",
          "beats": 4
        },
        {
          "start": 8,
          "root": 0,
          "quality": "maj",
          "beats": 4
        },
        {
          "start": 12,
          "root": 7,
          "quality": "7",
          "beats": 4
        },
        {
          "start": 16,
          "root": 0,
          "quality": "maj",
          "beats": 4
        },
        {
          "start": 20,
          "root": 0,
          "quality": "maj",
          "beats": 4
        },
        {
          "start": 24,
          "root": 5,
          "quality": "maj",
          "beats": 4
        },
        {
          "start": 28,
          "root": 0,
          "quality": "maj",
          "beats": 4
        },
        {
          "start": 32,
          "root": 0,
          "quality": "maj",
          "beats": 4
        },
        {
          "start": 36,
          "root": 7,
          "quality": "7",
          "beats": 4
        },
        {
          "start": 40,
          "root": 5,
          "quality": "maj",
          "beats": 4
        },
        {
          "start": 44,
          "root": 0,
          "quality": "maj",
          "beats": 4
        }
      ]
    },
    {
      "id": "joy",
      "title": "欢乐颂 Ode to Joy",
      "subtitle": "贝多芬 · 第九交响曲",
      "level": "轻松",
      "bpm": 108,
      "keyHint": "C 大调",
      "melody": [
        {
          "midi": 64,
          "beats": 1,
          "start": 0
        },
        {
          "midi": 64,
          "beats": 1,
          "start": 1
        },
        {
          "midi": 65,
          "beats": 1,
          "start": 2
        },
        {
          "midi": 67,
          "beats": 1,
          "start": 3
        },
        {
          "midi": 67,
          "beats": 1,
          "start": 4
        },
        {
          "midi": 65,
          "beats": 1,
          "start": 5
        },
        {
          "midi": 64,
          "beats": 1,
          "start": 6
        },
        {
          "midi": 62,
          "beats": 1,
          "start": 7
        },
        {
          "midi": 60,
          "beats": 1,
          "start": 8
        },
        {
          "midi": 60,
          "beats": 1,
          "start": 9
        },
        {
          "midi": 62,
          "beats": 1,
          "start": 10
        },
        {
          "midi": 64,
          "beats": 1,
          "start": 11
        },
        {
          "midi": 64,
          "beats": 1.5,
          "start": 12
        },
        {
          "midi": 62,
          "beats": 0.5,
          "start": 13.5
        },
        {
          "midi": 62,
          "beats": 2,
          "start": 14
        },
        {
          "midi": 64,
          "beats": 1,
          "start": 16
        },
        {
          "midi": 64,
          "beats": 1,
          "start": 17
        },
        {
          "midi": 65,
          "beats": 1,
          "start": 18
        },
        {
          "midi": 67,
          "beats": 1,
          "start": 19
        },
        {
          "midi": 67,
          "beats": 1,
          "start": 20
        },
        {
          "midi": 65,
          "beats": 1,
          "start": 21
        },
        {
          "midi": 64,
          "beats": 1,
          "start": 22
        },
        {
          "midi": 62,
          "beats": 1,
          "start": 23
        },
        {
          "midi": 60,
          "beats": 1,
          "start": 24
        },
        {
          "midi": 60,
          "beats": 1,
          "start": 25
        },
        {
          "midi": 62,
          "beats": 1,
          "start": 26
        },
        {
          "midi": 64,
          "beats": 1,
          "start": 27
        },
        {
          "midi": 62,
          "beats": 1.5,
          "start": 28
        },
        {
          "midi": 60,
          "beats": 0.5,
          "start": 29.5
        },
        {
          "midi": 60,
          "beats": 2,
          "start": 30
        }
      ],
      "backing": [
        {
          "start": 0,
          "root": 0,
          "quality": "maj",
          "beats": 4
        },
        {
          "start": 4,
          "root": 0,
          "quality": "maj",
          "beats": 4
        },
        {
          "start": 8,
          "root": 7,
          "quality": "7",
          "beats": 4
        },
        {
          "start": 12,
          "root": 7,
          "quality": "7",
          "beats": 4
        },
        {
          "start": 16,
          "root": 0,
          "quality": "maj",
          "beats": 4
        },
        {
          "start": 20,
          "root": 0,
          "quality": "maj",
          "beats": 4
        },
        {
          "start": 24,
          "root": 7,
          "quality": "7",
          "beats": 4
        },
        {
          "start": 28,
          "root": 0,
          "quality": "maj",
          "beats": 4
        }
      ]
    },
    {
      "id": "grace",
      "title": "奇异恩典 Amazing Grace",
      "subtitle": "传统赞美诗 · 指弹经典",
      "level": "入门",
      "bpm": 88,
      "keyHint": "G 大调",
      "melody": [
        {
          "midi": 62,
          "beats": 1,
          "start": 0
        },
        {
          "midi": 67,
          "beats": 2,
          "start": 1
        },
        {
          "midi": 71,
          "beats": 1,
          "start": 3
        },
        {
          "midi": 67,
          "beats": 2,
          "start": 4
        },
        {
          "midi": 71,
          "beats": 1,
          "start": 6
        },
        {
          "midi": 74,
          "beats": 3,
          "start": 7
        },
        {
          "midi": 0,
          "beats": 1,
          "start": 10
        },
        {
          "midi": 74,
          "beats": 2,
          "start": 11
        },
        {
          "midi": 71,
          "beats": 1,
          "start": 13
        },
        {
          "midi": 67,
          "beats": 2,
          "start": 14
        },
        {
          "midi": 64,
          "beats": 1,
          "start": 16
        },
        {
          "midi": 67,
          "beats": 2,
          "start": 17
        },
        {
          "midi": 62,
          "beats": 1,
          "start": 19
        },
        {
          "midi": 67,
          "beats": 2,
          "start": 20
        },
        {
          "midi": 71,
          "beats": 1,
          "start": 22
        },
        {
          "midi": 67,
          "beats": 2,
          "start": 23
        },
        {
          "midi": 71,
          "beats": 1,
          "start": 25
        },
        {
          "midi": 74,
          "beats": 3,
          "start": 26
        },
        {
          "midi": 0,
          "beats": 1,
          "start": 29
        },
        {
          "midi": 64,
          "beats": 2,
          "start": 30
        },
        {
          "midi": 79,
          "beats": 4,
          "start": 32
        },
        {
          "midi": 71,
          "beats": 1,
          "start": 36
        },
        {
          "midi": 74,
          "beats": 2,
          "start": 37
        },
        {
          "midi": 76,
          "beats": 1,
          "start": 39
        },
        {
          "midi": 74,
          "beats": 2,
          "start": 40
        },
        {
          "midi": 71,
          "beats": 1,
          "start": 42
        },
        {
          "midi": 67,
          "beats": 2,
          "start": 43
        },
        {
          "midi": 62,
          "beats": 1,
          "start": 45
        },
        {
          "midi": 67,
          "beats": 2,
          "start": 46
        },
        {
          "midi": 71,
          "beats": 1,
          "start": 48
        },
        {
          "midi": 67,
          "beats": 2,
          "start": 49
        },
        {
          "midi": 64,
          "beats": 2,
          "start": 51
        },
        {
          "midi": 62,
          "beats": 4,
          "start": 53
        }
      ],
      "backing": [
        {
          "start": 0,
          "root": 7,
          "quality": "maj",
          "beats": 4
        },
        {
          "start": 4,
          "root": 0,
          "quality": "maj",
          "beats": 4
        },
        {
          "start": 8,
          "root": 7,
          "quality": "maj",
          "beats": 4
        },
        {
          "start": 12,
          "root": 7,
          "quality": "7",
          "beats": 4
        },
        {
          "start": 16,
          "root": 7,
          "quality": "maj",
          "beats": 4
        },
        {
          "start": 20,
          "root": 0,
          "quality": "maj",
          "beats": 4
        },
        {
          "start": 24,
          "root": 7,
          "quality": "maj",
          "beats": 4
        },
        {
          "start": 28,
          "root": 7,
          "quality": "maj",
          "beats": 4
        },
        {
          "start": 32,
          "root": 7,
          "quality": "maj",
          "beats": 4
        },
        {
          "start": 36,
          "root": 0,
          "quality": "maj",
          "beats": 4
        },
        {
          "start": 40,
          "root": 7,
          "quality": "maj",
          "beats": 4
        }
      ]
    }
  ],
  "KEY_MAP_PIANO": [
    {
      "code": "KeyZ",
      "offset": 0,
      "label": "Z"
    },
    {
      "code": "KeyS",
      "offset": 1,
      "label": "S",
      "black": true
    },
    {
      "code": "KeyX",
      "offset": 2,
      "label": "X"
    },
    {
      "code": "KeyD",
      "offset": 3,
      "label": "D",
      "black": true
    },
    {
      "code": "KeyC",
      "offset": 4,
      "label": "C"
    },
    {
      "code": "KeyV",
      "offset": 5,
      "label": "V"
    },
    {
      "code": "KeyG",
      "offset": 6,
      "label": "G",
      "black": true
    },
    {
      "code": "KeyB",
      "offset": 7,
      "label": "B"
    },
    {
      "code": "KeyH",
      "offset": 8,
      "label": "H",
      "black": true
    },
    {
      "code": "KeyN",
      "offset": 9,
      "label": "N"
    },
    {
      "code": "KeyJ",
      "offset": 10,
      "label": "J",
      "black": true
    },
    {
      "code": "KeyM",
      "offset": 11,
      "label": "M"
    },
    {
      "code": "KeyQ",
      "offset": 12,
      "label": "Q"
    },
    {
      "code": "Digit2",
      "offset": 13,
      "label": "2",
      "black": true
    },
    {
      "code": "KeyW",
      "offset": 14,
      "label": "W"
    },
    {
      "code": "Digit3",
      "offset": 15,
      "label": "3",
      "black": true
    },
    {
      "code": "KeyE",
      "offset": 16,
      "label": "E"
    },
    {
      "code": "KeyR",
      "offset": 17,
      "label": "R"
    },
    {
      "code": "Digit5",
      "offset": 18,
      "label": "5",
      "black": true
    },
    {
      "code": "KeyT",
      "offset": 19,
      "label": "T"
    },
    {
      "code": "Digit6",
      "offset": 20,
      "label": "6",
      "black": true
    },
    {
      "code": "KeyY",
      "offset": 21,
      "label": "Y"
    },
    {
      "code": "Digit7",
      "offset": 22,
      "label": "7",
      "black": true
    },
    {
      "code": "KeyU",
      "offset": 23,
      "label": "U"
    },
    {
      "code": "KeyI",
      "offset": 24,
      "label": "I"
    },
    {
      "code": "Digit9",
      "offset": 25,
      "label": "9",
      "black": true
    },
    {
      "code": "KeyO",
      "offset": 26,
      "label": "O"
    },
    {
      "code": "Digit0",
      "offset": 27,
      "label": "0",
      "black": true
    },
    {
      "code": "KeyP",
      "offset": 28,
      "label": "P"
    }
  ]
};

function midiToToneNote(midi) {
  midi = Math.round(midi);
  const pc = ((midi % 12) + 12) % 12;
  const oct = Math.floor(midi / 12) - 1;
  return DATA.TONE_PCS[pc] + oct;
}
function midiToDisplay(midi, useFlats) {
  midi = Math.round(midi);
  const pc = ((midi % 12) + 12) % 12;
  const oct = Math.floor(midi / 12) - 1;
  return (useFlats ? DATA.FLAT_PCS : DATA.DISPLAY_PCS)[pc] + oct;
}
function spellPc(pc, rootPc) {
  pc = ((pc % 12) + 12) % 12;
  rootPc = ((rootPc % 12) + 12) % 12;
  const sharpKeys = [7, 2, 9, 4, 11, 6, 1];
  const preferSharp = sharpKeys.includes(rootPc);
  return preferSharp ? DATA.SHARP_PCS[pc] : DATA.FLAT_PCS[pc];
}
function midiToFreq(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }
function chordLabel(rootPc, qualityId, withEn) {
  const type = DATA.CHORD_TYPES.find(t => t.id === qualityId) || DATA.CHORD_TYPES[0];
  const rootName = spellPc(rootPc, rootPc).replace('#', '♯').replace('b', '♭');
  return rootName + type.suffix.replace('#', '♯');
}
function chordNotes(rootPc, qualityId, octave) {
  const type = DATA.CHORD_TYPES.find(t => t.id === qualityId) || DATA.CHORD_TYPES[0];
  const oct = octave == null ? 3 : octave;
  const rootMidi = 12 * (oct + 1) + ((rootPc % 12 + 12) % 12);
  return type.intervals.map(iv => rootMidi + iv);
}
function getFingering(rootPc, qualityId) {
  return DATA.CHORD_FINGERINGS[((rootPc % 12) + 12) % 12][qualityId] || DATA.CHORD_FINGERINGS[0].maj;
}
function parseNote(note) {
  note = String(note).trim().replace(/♯/g, '#').replace(/♭/g, 'b');
  const m = /^([A-G])(#|b)?(-?\d)$/.exec(note);
  const base = { C:0, D:2, E:4, F:5, G:7, A:9, B:11 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  return 12 * (parseInt(m[3], 10) + 1) + base;
}

DATA.midiToToneNote = midiToToneNote;
DATA.midiToDisplay = midiToDisplay;
DATA.spellPc = spellPc;
DATA.midiToFreq = midiToFreq;
DATA.chordLabel = chordLabel;
DATA.chordNotes = chordNotes;
DATA.getFingering = getFingering;
DATA.parseNote = parseNote;
window.SONORA_DATA = DATA;
})();
