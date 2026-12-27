/* Supply catalog, one source for the shop page (stamped by tools/build.js) and the cart.
   Shopify is the authority on price and stock. store.js reads the live catalog and only
   opens the cart after it answers. An item with no Shopify variant in shopify.js cannot be
   bought online, so it shows as a quote item. Run node tools/build.js after editing. */
(function(){
window.MSS_CATALOG = [
    { id:'printers', name:'Printers & Printheads',
      blurb:'Industrial and desktop thermal printers, spare units, and replacement printheads.',
      items:[
        {id:'zebra-zd621', img:'images/products/zebra-zd621.webp', more:['images/products/zebra-zd621-2.webp'],   name:'Zebra ZD621 Desktop Printer',        sub:'203 dpi · USB / Ethernet / Bluetooth', tag:'Desktop',    price:649,  unit:'each'},
        {id:'zebra-zt411', img:'images/products/zebra-zt411.webp', more:['images/products/zebra-zt411-front.webp','images/products/zebra-zt411-right.webp','images/products/zebra-zt411-open.webp'],   name:'Zebra ZT411 Industrial Printer',     sub:'4" wide · high-volume production',     tag:'Industrial', price:1899, unit:'each'},
        {id:'datamax-iclass', img:'images/products/datamax-iclass.webp', more:['images/products/datamax-iclass-2.webp'],name:"Datamax-O'Neil I-Class Mark II",     sub:'Rugged all-metal industrial unit',     tag:'Industrial', price:1499, unit:'each'},
        {id:'honeywell-pm45', img:'images/products/honeywell-pm45.webp',name:'Honeywell PM45 Industrial Printer',  sub:'Color touch display · fast throughput',tag:'Industrial', price:1750, unit:'each'},
        {id:'sato-cl4sxr', img:'images/products/sato-cl4sxr.webp', more:['images/products/sato-cl4sxr-open.webp','images/products/sato-cl4sxr-head.webp'], name:'SATO CL4-SXR Industrial Printer',    sub:'RFID-ready · 4" print width',          tag:'Industrial', price:1650, unit:'each'},
        {id:'zebra-gk420d', img:'images/products/zebra-gk420d.webp',  name:'Zebra GK420d (Refurbished)',         sub:'Direct thermal · budget-friendly spare',tag:'Spare',     price:299,  unit:'each'},
        {id:'printhead-203', img:'images/products/printhead-203.webp', name:'Replacement Printhead, 203 dpi',     sub:'Tell us your printer model',          tag:'Parts',     price:189,  unit:'each'}
      ]},
    { id:'ribbons', name:'Thermal-Transfer Ribbons',
      blurb:'Wax, wax-resin, resin, and specialty colors, matched to your stock and print head.',
      items:[
        {id:'tt-wax-433', img:'images/products/tt-wax-433.webp',     name:'Wax Ribbon, 4.33" × 1476\'',        sub:'General-purpose, black',            tag:'Wax',       price:12.50, unit:'per roll'},
        {id:'tt-waxresin-433', img:'images/products/tt-waxresin-433.webp',name:'Wax-Resin Ribbon, 4.33" × 1476\'',  sub:'Durable, smudge-resistant',         tag:'Wax-Resin', price:18.00, unit:'per roll'},
        {id:'tt-resin-433', img:'images/products/tt-resin-433.webp',   name:'Resin Ribbon, 4.33" × 1476\'',      sub:'Chemical & heat resistant',         tag:'Resin',     price:24.00, unit:'per roll'},
        {id:'tt-wax-236', img:'images/products/tt-wax-236.webp',     name:'Wax Ribbon, 2.36" × 1476\'',        sub:'Narrow-web, black',                 tag:'Wax',       price:9.75,  unit:'per roll'},
        {id:'tt-color', img:'images/products/tt-color.webp', more:['images/products/tt-color-blue.webp','images/products/tt-color-green.webp','images/products/tt-color-white.webp'],       name:'Resin Ribbon, Specialty Color',     sub:'Red · Blue · Green · White',        tag:'Color',     price:28.00, unit:'per roll'},
        {id:'tt-nearedge', img:'images/products/tt-nearedge.webp',    name:'Near-Edge Resin Ribbon',            sub:'For high-speed near-edge heads',     tag:'Resin',     price:32.00, unit:'per roll'}
      ]},
    { id:'markers', name:'Paint Markers & Coding',
      blurb:'Industrial paint markers, coding fluids, and inkjet cartridges.',
      items:[
        {id:'pm-white', img:'images/products/pm-white.webp',    name:'Industrial Paint Marker, White',     sub:'Fast-dry, weatherproof',           tag:'Marker', price:4.50,  unit:'each'},
        {id:'pm-yellow', img:'images/products/pm-yellow.webp',   name:'Valve-Action Paint Marker, Yellow',  sub:'Low-corrosion, high-visibility',   tag:'Marker', price:5.25,  unit:'each'},
        {id:'pm-12pack', img:'images/products/pm-12pack.webp',   name:'Paint Markers, White (12-pack)',     sub:'Single color, bulk value',         tag:'Marker', price:42.00, unit:'per pack'},
        {id:'cd-makeup',   name:'Coding Make-Up Fluid',               sub:'Videojet-compatible',              tag:'Coding', price:48.00, unit:'per bottle'},
        {id:'cd-cartridge',name:'Inkjet Coding Cartridge',            sub:'Date / lot / batch coding',        tag:'Coding', price:36.00, unit:'each'}
      ]},
    { id:'applicators', name:'Rollers & Applicators',
      blurb:'Hand-held to tabletop label applicators, rollers, and tools.',
      items:[
        {id:'app-hand', img:'images/products/app-hand.webp',    name:'Hand-Held Label Applicator',        sub:'Trigger-fed, ergonomic grip',     tag:'Applicator', price:129, unit:'each'},
        {id:'app-table', img:'images/products/app-table.webp',   name:'Tabletop Roller Applicator',        sub:'Semi-automatic, repeatable',      tag:'Applicator', price:349, unit:'each'},
        {id:'app-roller', img:'images/products/app-roller.webp',  name:'Replacement Rubber Roller',         sub:'Tell us your applicator model',           tag:'Parts',      price:39,  unit:'each'},
        {id:'app-bottle', img:'images/products/app-bottle.webp',  name:'Round-Product / Bottle Applicator', sub:'Wrap labels onto cylinders',      tag:'Applicator', price:899, unit:'each'},
        {id:'app-squeegee', img:'images/products/app-squeegee.webp',name:'Felt-Edge Squeegee',                sub:'Bubble-free hand application',    tag:'Tool',       price:7.50,unit:'each'}
      ]},
    { id:'coatings', name:'UV Varnish & Coatings',
      blurb:'Gloss and matte UV varnish, overlaminates, and spot-UV finishing.',
      items:[
        {id:'uv-gloss',name:'UV Gloss Varnish, 1 gal',  sub:'High-shine protective finish',  tag:'Varnish',  price:89,  unit:'per gallon'},
        {id:'uv-matte',name:'UV Matte Varnish, 1 gal',  sub:'Soft-touch, glare-free',        tag:'Varnish',  price:94,  unit:'per gallon'},
        {id:'lam-film', name:'Overlaminate Film, Roll',  sub:'Scuff & moisture protection',   tag:'Laminate', price:65,  unit:'per roll'},
        {id:'spot-uv', name:'Spot-UV Coating Kit',      sub:'Selective high-gloss accents',  tag:'Coating',  price:120, unit:'per kit'}
      ]},
    { id:'barcodes', name:'Barcodes & Scanning',
      blurb:'GS1 barcode setup, verification, and handheld scanners.',
      items:[
        {id:'bc-gs1', img:'images/products/bc-gs1.webp',     name:'GS1 Barcode Setup (UPC / EAN)',   sub:'Retail-ready, registered',     tag:'Service', price:60,  unit:'one-time'},
        {id:'bc-verify',  name:'Barcode Verification, per design',sub:'ISO grade report',            tag:'Service', price:45,  unit:'per design'},
        {id:'bc-usb', img:'images/products/bc-usb.webp',     name:'Handheld Barcode Scanner, USB',   sub:'1D / 2D, plug-and-play',       tag:'Scanner', price:129, unit:'each'},
        {id:'bc-wireless', img:'images/products/bc-wireless.webp', more:['images/products/bc-wireless-front.webp'],name:'Wireless 2D Barcode Scanner',     sub:'Bluetooth, long-range',        tag:'Scanner', price:279, unit:'each'}
      ]},
    { id:'software', name:'Label Software',
      blurb:'Design and print software, plus setup and training.',
      items:[
        {id:'sw-bartender-start',name:'BarTender Starter',            sub:'Design + print essentials',   tag:'Software', price:327, unit:'per license'},
        {id:'sw-bartender-pro',  name:'BarTender Professional',       sub:'Databases + automation',      tag:'Software', price:695, unit:'per license'},
        {id:'sw-nicelabel',      name:'NiceLabel Designer Pro',       sub:'Dynamic, data-driven labels', tag:'Software', price:599, unit:'per license'},
        {id:'sw-training',       name:'Design Setup & Training, 1 hr',sub:'Remote, one-on-one',          tag:'Service',  price:95,  unit:'per hour'}
      ]},
    { id:'custom', name:'Custom Orders & Services',
      blurb:'Custom labels, tooling, rush production, and managed inventory.',
      items:[
        {id:'cu-quote',  name:'Custom Label Quote',               sub:'Any size, stock, or finish',     tag:'Service', price:0},
        {id:'cu-lids', img:'images/cut/lake-lodge.webp',   name:'Keurig-Compatible Foil Lids',      sub:'Custom-printed pod lidding',     tag:'Service', price:0},
        {id:'cu-managed',name:'Managed Inventory Consultation',   sub:'Just-in-time printing program',  tag:'Service', price:0},
        {id:'cu-die',    name:'Custom Die / Tooling',             sub:'New label shapes & sizes',       tag:'Service', price:250, from:true},
        {id:'cu-rush',   name:'Rush Production',                  sub:'Priority queue, per order',      tag:'Service', price:75,  unit:'per order'}
      ]}
  ];
var I0='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">';
  var ICONS = {
    printers:    I0+'<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
    ribbons:     I0+'<rect x="2" y="2" width="20" height="20" rx="2.5"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="2" y1="7" x2="7" y2="7"/><line x1="2" y1="17" x2="7" y2="17"/><line x1="17" y1="17" x2="22" y2="17"/><line x1="17" y1="7" x2="22" y2="7"/></svg>',
    markers:     I0+'<path d="M17 3a2.83 2.83 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>',
    applicators: I0+'<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
    coatings:    I0+'<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>',
    barcodes:    I0+'<line x1="4" y1="6" x2="4" y2="18"/><line x1="8" y1="6" x2="8" y2="18"/><line x1="12" y1="6" x2="12" y2="18"/><line x1="16" y1="6" x2="16" y2="18"/><line x1="20" y1="6" x2="20" y2="18"/></svg>',
    software:    I0+'<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    custom:      I0+'<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>'
  };
  window.MSS_ICONS = ICONS;
})();
