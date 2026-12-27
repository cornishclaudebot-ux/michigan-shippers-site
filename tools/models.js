/* What each label page shows. pic = a rendered product wearing a label we really printed; turn = the
   same product from 25 angles. print = the flat label itself, exactly as printed.
   The first entry is also the tile on the home page. To add one, see tools/README-3d.md */
const on = (id, who, what) => ({ id, pic: `images/3d/${id}.webp`, turn: `images/3d/${id}/`, cap: `${who} on ${what}` });
const print = (n, cap) => ({ id: 'print-' + n, pic: `images/cut/${n}.webp`, cap });
const R = 'a rendered ', lid = (n, who) => on('pod-' + n, `Real ${who} lid artwork`, R + 'pod');
exports.HERO = { pic: 'images/3d/hero.webp', cap: 'Real customer label artwork on rendered rolls, a jar and coffee pods' };
exports.SHELF = { pic: 'images/3d/shelf.webp', cap: 'Real customer label artwork on rendered rolls' };
exports.MODELS = {
  'product-labels': [on('roll-fortinos', "Real Fortino's artwork", R + 'roll'), on('jar-fortinos', "Real Fortino's artwork", R + 'jar'), on('roll-fortinos-red', "Real Fortino's deli artwork", R + 'roll'), print('fortinos-gold', "The Fortino's label we printed")],
  'food-beverage': [on('jar-toms', "Real Tom's Food Markets artwork", R + 'jar'), lid('mucho-gusto', 'Mucho Gusto cocoa'), on('roll-fortinos-red', "Real Fortino's deli artwork", R + 'roll'), print('toms-food-markets', "The Tom's Food Markets label we printed")],
  'foil-lids': [lid('crazy-cups-raspberry', 'Crazy Cups Raspberry Truffle'), lid('crazy-cups-coconut', 'Crazy Cups Rum Coconut'), lid('crazy-cups-cherry', 'Crazy Cups Black Forest'), lid('brooklyn-bean', 'Brooklyn Bean cocoa'), lid('lake-lodge', 'Green Mountain Lake and Lodge'), print('crazy-cups-raspberry', 'The Crazy Cups lid we printed')],
  'shipping-labels': [on('carton-aventics', 'Real Aventics artwork', R + 'carton'), on('carton-toms', "Real Tom's Food Markets artwork", R + 'carton'), print('aventics', 'The Aventics label we printed')],
  'barcode-labels': [on('roll-videojet', 'Real Videojet artwork', R + 'roll'), on('carton-videojet', 'Real Videojet artwork', R + 'carton'), print('videojet', 'The Videojet label we printed')],
  'inventory-dots': [on('dots', 'Color code dots', 'rendered rolls')],
  'warning-safety': [on('panel-ground', 'Real grounding label artwork', R + 'equipment door'), on('panel-sight-glass', 'Real sight glass warning artwork', R + 'equipment door'), print('attention-earth-ground', 'The grounding label we printed')],
  'asset-serial': [on('panel-carlon', 'Real Carlon Meter artwork', R + 'equipment door'), on('panel-videojet', 'Real Videojet artwork', R + 'equipment door'), print('carlon-meter', 'The Carlon Meter plate we printed')],
};
