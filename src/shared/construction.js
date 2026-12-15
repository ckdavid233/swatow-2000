// Ids 0 and 1 are the original district inspection and survey cameras.
export const setup = Object.freeze({
  post: 2,
  shops: 3,
  doorway: 4,
  peach: 5,
  griddle: 6,
  closingTime: 7,
  lift: 8,
  lantern: 9,
  fishAtHome: 10,
  relief: 11,
  stamp: 12,
  sunlight: 13,
})
export const meetDistrict = (mode) => mode >= setup.post && mode <= setup.sunlight
