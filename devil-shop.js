const YuzuDevilShop = (() => {
  const offers = {
    rareWeapon: {
      type: 'weapons',
      grade: 'rare',
      quantity: 1,
      basePrice: 5
    },
    epicWeapon: {
      type: 'weapons',
      grade: 'epic',
      quantity: 1,
      basePrice: 10
    },
    legendaryWeapon: {
      type: 'weapons',
      grade: 'legendary',
      quantity: 1,
      basePrice: 20
    },
    legendaryFruit: {
      type: 'fruits',
      grade: 'legendary',
      quantity: 3,
      basePrice: 10
    },
    legendaryHoney: {
      type: 'honey',
      grade: 'legendary',
      quantity: 3,
      basePrice: 15
    },
    sacredLantern: {
      type: 'lights',
      grade: 'sacredLantern',
      quantity: 3,
      basePrice: 10
    },
    legendaryMushroom: {
      type: 'mushrooms',
      grade: 'legendary',
      quantity: 3,
      basePrice: 10
    },
    legendaryBundle: {
      type: 'bundle',
      grade: 'legendary',
      quantity: 5,
      basePrice: 40
    }
  };
  return {
    offers
  };
})();
