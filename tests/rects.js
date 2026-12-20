console.log(
  JSON.stringify(
    Object.fromEntries(
      ['items', 'boxing', 'charms', 'wing', 'masks', 'tech', 'motion', 'hero', 'duel'].map((k) => [k, rects[k]])
    )
  )
);
