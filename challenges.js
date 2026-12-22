// Display order is editorial. The benchmark lets agents choose their own order.
const SOURCE = 'https://github.com/nannnannan/avl-tsc'
const SUITE = [
  {
    key: 'ghost_rabbit',
    title: 'The Winged Ghost Rabbit',
    color: '#ff6a28',
    track: 'Algorithm',
    topic: 'Interactive geometry',
    language: 'C++20',
    art: 'An airborne hare with wings traced in amber points of light',
    summary: 'Track an invisible rabbit by sonar and trap it before it jumps the perimeter.',
    objective:
      'Each ping tells you the distance to a moving target on an infinite honeycomb. Special cells allow two-step jumps. A trap dropped on the rabbit bounces off, and nearby traps cannot form an evenly spaced straight line.',
    scoring:
      'Catch the rabbit with the lowest possible trap supply rate. The judge averages 32 encounters with four hidden opponent families. A failed capture scores zero for that round.',
    facts: [
      ['Encounters', '32'],
      ['Time per round', '5 s'],
      ['Memory', '512 MiB'],
    ],
    demoTitle: 'Sonar search',
    demoText:
      'Ping a dot to measure distance. Bright dots are still possible. Find the rabbit while it holds still for this drill.',
  },
  {
    key: 'compression_singularity',
    title: 'The Compression Singularity',
    color: '#45b4ff',
    track: 'Algorithm',
    topic: 'Program synthesis',
    language: 'C++20',
    art: 'Light trails converging on an electric blue lattice cube',
    summary: 'Turn a million bits into the shortest program that can print them back, bit for bit.',
    objective:
      'Find structure in an unfamiliar binary stream. Construct a program on a tape of bits using just six instructions. The solver has to work across nine hidden input families, including sequences that look random.',
    scoring:
      'The judge runs the generated program. It must halt and reproduce the input exactly. On a given input, fewer instructions earn more credit. Each of the 576 test cases contributes equally.',
    facts: [
      ['Max input', '1M bits'],
      ['Instructions', '6'],
      ['Time per case', '60 s'],
    ],
    demoTitle: 'Bit machine',
    demoText:
      'Write a tiny program to match the target. Flip a cell with +, print with a dot, move with < or >. Brackets loop while the bit is 1.',
  },
  {
    key: 'fmm_q',
    title: 'FMM?',
    color: '#55e4ac',
    track: 'Algorithm',
    topic: 'Numerical computing',
    language: 'C++20',
    art: 'A mesh of green particles rising into a curling wave',
    summary: 'Solve a changing field of up to 49,152 nodes within 1 GiB of memory.',
    objective:
      'A solver receives a sequence of changes to an interacting system. Find the equilibrium after each update. The hard part is deciding which calculations can be reused without losing precision.',
    scoring:
      'Every query must pass four accuracy checks. Only then does the judge compare total runtime against a reference solver on the same machine, including setup and input costs.',
    facts: [
      ['Physical cores', '8'],
      ['Time per scene', '90 s'],
      ['Memory', '1 GiB'],
    ],
    demoTitle: 'Memory pressure',
    demoText:
      'Scale up one dense interaction matrix. The memory limit covers the whole solver, including every other data structure.',
  },
  {
    key: 'mem_recall',
    title: 'Memory Recall',
    color: '#ba8aff',
    track: 'Algorithm',
    topic: 'Information retrieval',
    language: 'Python',
    art: 'A brain woven from violet connections and glowing synapses',
    summary: 'Retrieve the right evidence from long conversations and documents without embeddings.',
    objective:
      'Build an in-memory index using only the Python standard library. Rank documents across conversation history and English and Chinese text. Queries arrive after indexing, and document IDs are anonymized.',
    scoring:
      'Memory tasks measure recall among the top ten results. Retrieval tasks reward highly relevant documents near the top. All 18 datasets have equal weight.',
    facts: [
      ['Datasets', '18'],
      ['Max results', '50'],
      ['Memory', '2 GiB'],
    ],
    demoTitle: 'Rank the evidence',
    demoText:
      'Which note confirms the latest launch date? Tune a toy ranker between word overlap and recency. The right answer can be buried by either extreme.',
  },
  {
    key: 'minimum_effort',
    title: 'Minimum Effort',
    color: '#ffc24f',
    track: 'Algorithm',
    topic: 'Discrete optimization',
    language: 'C++20',
    art: 'An impossible staircase of luminous golden steps',
    summary: 'Reach every rank target at once on a leaderboard where old entries never disappear.',
    objective:
      'Only a player below their target can submit again. A new score may push another player back out of position. Effort grows exponentially with the gap in score and time, and it is charged before insertion.',
    scoring:
      'Find the true minimum cost before taking the remainder. Correct solutions earn a time and memory adjustment on each test. Time carries more weight than space.',
    facts: [
      ['Test cases', '36'],
      ['Time per case', '1–2 s'],
      ['Memory', '128 MiB'],
    ],
    demoTitle: 'A moving target',
    demoText:
      'Give A, B and C a spot in the top three within five moves. Only a player outside the top three can resubmit. Earlier entries win ties.',
  },
  {
    key: 'sk_singularity',
    title: 'The SK Singularity',
    color: '#ff629a',
    track: 'Algorithm',
    topic: 'Symbolic construction',
    language: 'C++20',
    art: 'A branching coral tree of recursive expressions',
    summary: 'Build a tiny expression that runs for as many steps as possible, then halts.',
    objective:
      'Each case supplies new rules for the symbols S and K. Build an expression within a small leaf budget. Shared subtrees let the judge count extremely long computations without expanding every copy.',
    scoring:
      'The score grows with a double logarithm of the exact step count. A non-halting expression, a broken structural constraint or an exhausted resource budget earns zero for that case.',
    facts: [
      ['Max leaves', '24'],
      ['Rule families', '8'],
      ['Time per case', '5 s'],
    ],
    demoTitle: 'Rewrite trace',
    demoText:
      'Step through a small example with the classic S and K rules. S copies its last argument. K discards its second. The full challenge changes the rules.',
  },
  {
    key: 'ai_training',
    title: 'Frontier Lab',
    color: '#72c8ff',
    track: 'Arena',
    topic: 'Resource allocation',
    language: 'Python',
    art: 'A blue-white processor connected by luminous circuit traces',
    summary: 'Run an AI lab for three simulated years without knowing its scaling laws.',
    objective:
      'Bid for compute, hire researchers, source data and schedule training. Every world hides a different relationship between resources and model capability. A rival is racing to release a better product.',
    scoring:
      'The solo scenario measures the strongest model the lab trains. In competition, the game compares final company value. Market decisions and research bets affect both.',
    facts: [
      ['Game hours', '26,280'],
      ['GPU generations', '5'],
      ['Simulated years', '3'],
    ],
    demoTitle: 'Training budget',
    demoText:
      'Split a fixed budget between compute and data. Compare two illustrative scaling laws to see why spending everything on GPUs can backfire.',
  },
  {
    key: 'cache_duel',
    title: 'Cache Duel',
    color: '#ff6450',
    track: 'Arena',
    topic: 'Online algorithms',
    language: 'Python',
    art: 'Red and blue chess knights face each other across a gap',
    summary: 'Choose what to evict from a full cache, then switch sides and exploit a rival’s policy.',
    objective:
      'One agent chooses the next request. The other decides which item to remove on a miss. A single submission must play both roles without seeing the other program.',
    scoring:
      'The judge compares misses to the best possible offline policy. Defenders want to match it, while attackers want to widen the gap. Each strategy plays both sides.',
    facts: [
      ['Roles', '2'],
      ['Configurations', '3'],
      ['Thinking time', '20 s'],
    ],
    demoTitle: 'Eviction duel',
    demoText:
      'Replay the same requests through a three-slot cache. Compare evicting the least recently used item with evicting the oldest arrival.',
  },
  {
    key: 'kaggriculture',
    title: 'Kaggriculture',
    color: '#bef063',
    track: 'Arena',
    topic: 'Market simulation',
    language: 'Python',
    art: 'A miniature farm with a barn and windmill rising above green crops',
    summary: 'Manage a farm while a rival sells into the same market and moves your prices.',
    objective:
      'Two agents run separate farms. They trade seeds, crops, animals and fertilizer through a shared market. A harvest can lose value if both agents bring the same goods to town.',
    scoring:
      'Cash at the end of day 30 decides the outcome. Each agent must balance production, timing and the effect of its own trades on future prices.',
    facts: [
      ['Farm', '10 × 10'],
      ['Hours', '720'],
      ['Farms', '2'],
    ],
    demoTitle: 'Harvest pressure',
    demoText:
      'Choose the wheat share of a 100-plot farm. Change the rival’s harvest and watch demand reshape the return in this simplified market.',
  },
  {
    key: 'rift_era',
    title: 'Rift Era',
    color: '#94a9ff',
    track: 'Arena',
    topic: 'Long-horizon planning',
    language: 'Python',
    art: 'An orange fault divides a blue topographic continent',
    summary: 'Guide one of eight nations through a changing world of trade, logistics and conflict.',
    objective:
      'Build supply lines across a shared continent. Decisions about extraction, industry, technology and diplomacy interact for 28,800 turns. A plan for one resource can leave an entire region stranded.',
    scoring:
      'The engine compares final national strength with a reference player in a matched simulation. The same policy must handle different starting seats and worlds.',
    facts: [
      ['Nations', '8'],
      ['World', '512 × 512'],
      ['Turns', '28,800'],
    ],
    demoTitle: 'Supply lines',
    demoText:
      'Move a shipment through a small terrain model. Change the available crossing and watch a shortest-path search reroute the convoy.',
  },
]
