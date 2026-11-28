// Ortak salonlardaki portre duvarı: her evin tanınmış üyeleri.
//
// Bu dosyada karakter BİLGİSİ yoktur — yalnızca hangi kayıtların gösterileceği ve yerel görsel dosyası yazılıdır.
// Asıl veriler (ev, slug, favori için kayıt) PotterDB API'den gelir; sayfa üyeliği API'deki ev bilgisiyle yeniden doğrular.
//
//   name   → PotterDB'deki adın BİREBİR aynısı (filter[name_in] ile aranır)
//   knownAs→ çerçevenin altındaki pirinç plakada yazan kısa ad
//   image  → public/images/houses/portraits/ altındaki yerel, küçültülmüş (480 px) WebP
//   focus  → (isteğe bağlı) fotoğrafın hangi kısmı ortada kalsın (CSS object-position)
// Görsellerin kaynağı: public/images/houses/SOURCES.md (Harry Potter Wiki / Fandom).
// Seçim ölçütü: görsel en az ~400 px genişlikte, çizim/karikatür değil, ev üyeliği API'de kayıtlı.
export const HOUSE_PORTRAITS = {
  gryffindor: [
    {
      name: 'Harry James Potter',
      knownAs: 'Harry Potter',
      image: '/images/houses/portraits/gryffindor/harry-potter.webp',
    },
    {
      name: 'Hermione Jean Granger',
      knownAs: 'Hermione Granger',
      image: '/images/houses/portraits/gryffindor/hermione-granger.webp',
    },
    {
      name: 'Ronald Bilius Weasley',
      knownAs: 'Ron Weasley',
      image: '/images/houses/portraits/gryffindor/ronald-weasley.webp',
    },
    {
      name: 'Albus Percival Wulfric Brian Dumbledore',
      knownAs: 'Albus Dumbledore',
      image: '/images/houses/portraits/gryffindor/albus-dumbledore.webp',
      focus: 'center 10%',
    },
    {
      name: 'Minerva McGonagall',
      knownAs: 'Minerva McGonagall',
      image: '/images/houses/portraits/gryffindor/minerva-mcgonagall.webp',
    },
    {
      name: 'Rubeus Hagrid',
      knownAs: 'Rubeus Hagrid',
      image: '/images/houses/portraits/gryffindor/rubeus-hagrid.webp',
    },
    {
      name: 'Sirius Black III',
      knownAs: 'Sirius Black',
      image: '/images/houses/portraits/gryffindor/sirius-black.webp',
    },
    {
      name: 'Remus John Lupin',
      knownAs: 'Remus Lupin',
      image: '/images/houses/portraits/gryffindor/remus-lupin.webp',
    },
    {
      name: 'Neville Longbottom',
      knownAs: 'Neville Longbottom',
      image: '/images/houses/portraits/gryffindor/neville-longbottom.webp',
    },
    {
      name: 'Fred Weasley I',
      knownAs: 'Fred Weasley',
      image: '/images/houses/portraits/gryffindor/fred-weasley.webp',
    },
    {
      name: 'George Weasley',
      knownAs: 'George Weasley',
      image: '/images/houses/portraits/gryffindor/george-weasley.webp',
    },
    {
      name: 'Molly Weasley (née Prewett)',
      knownAs: 'Molly Weasley',
      image: '/images/houses/portraits/gryffindor/molly-weasley.webp',
    },
  ],
  slytherin: [
    {
      name: 'Tom Marvolo Riddle',
      knownAs: 'Lord Voldemort',
      image: '/images/houses/portraits/slytherin/tom-riddle.webp',
    },
    {
      name: 'Draco Lucius Malfoy',
      knownAs: 'Draco Malfoy',
      image: '/images/houses/portraits/slytherin/draco-malfoy.webp',
    },
    {
      name: 'Severus Snape',
      knownAs: 'Severus Snape',
      image: '/images/houses/portraits/slytherin/severus-snape.webp',
      focus: 'center 12%',
    },
    {
      name: 'Narcissa Malfoy (née Black)',
      knownAs: 'Narcissa Malfoy',
      image: '/images/houses/portraits/slytherin/narcissa-malfoy.webp',
    },
    {
      name: 'Lucius Malfoy',
      knownAs: 'Lucius Malfoy',
      image: '/images/houses/portraits/slytherin/lucius-malfoy.webp',
    },
    {
      name: 'Bellatrix Lestrange (née Black)',
      knownAs: 'Bellatrix Lestrange',
      image: '/images/houses/portraits/slytherin/bellatrix-lestrange.webp',
      focus: 'center 10%',
    },
    {
      name: 'Horace Eugene Flaccus Slughorn',
      knownAs: 'Horace Slughorn',
      image: '/images/houses/portraits/slytherin/horace-slughorn.webp',
    },
    {
      name: 'Dolores Jane Umbridge',
      knownAs: 'Dolores Umbridge',
      image: '/images/houses/portraits/slytherin/dolores-umbridge.webp',
    },
    {
      name: 'Blaise Zabini',
      knownAs: 'Blaise Zabini',
      image: '/images/houses/portraits/slytherin/blaise-zabini.webp',
    },
  ],
  ravenclaw: [
    {
      name: 'Luna Scamander (née Lovegood)',
      knownAs: 'Luna Lovegood',
      image: '/images/houses/portraits/ravenclaw/luna-lovegood.webp',
    },
    {
      name: 'Cho Chang',
      knownAs: 'Cho Chang',
      image: '/images/houses/portraits/ravenclaw/cho-chang.webp',
    },
    {
      name: 'Gilderoy Lockhart',
      knownAs: 'Gilderoy Lockhart',
      image: '/images/houses/portraits/ravenclaw/gilderoy-lockhart.webp',
    },
    {
      name: 'Myrtle Elizabeth Warren',
      knownAs: 'Moaning Myrtle',
      image: '/images/houses/portraits/ravenclaw/myrtle-warren.webp',
    },
    {
      name: 'Padma Patil',
      knownAs: 'Padma Patil',
      image: '/images/houses/portraits/ravenclaw/padma-patil.webp',
    },
    {
      name: 'Sybill Patricia Trelawney',
      knownAs: 'Sybill Trelawney',
      image: '/images/houses/portraits/ravenclaw/sybill-trelawney.webp',
    },
    {
      name: 'Helena Ravenclaw',
      knownAs: 'Helena Ravenclaw',
      image: '/images/houses/portraits/ravenclaw/helena-ravenclaw.webp',
      focus: 'center 6%',
    },
    {
      name: 'Garrick Ollivander',
      knownAs: 'Garrick Ollivander',
      image: '/images/houses/portraits/ravenclaw/garrick-ollivander.webp',
    },
    {
      name: 'Filius Flitwick',
      knownAs: 'Filius Flitwick',
      image: '/images/houses/portraits/ravenclaw/filius-flitwick.webp',
      focus: 'center 10%',
    },
    {
      name: 'Michael Corner',
      knownAs: 'Michael Corner',
      image: '/images/houses/portraits/ravenclaw/michael-corner.webp',
    },
  ],
  hufflepuff: [
    {
      name: 'Cedric Diggory',
      knownAs: 'Cedric Diggory',
      image: '/images/houses/portraits/hufflepuff/cedric-diggory.webp',
    },
    {
      name: 'Nymphadora Lupin (née Tonks)',
      knownAs: 'Nymphadora Tonks',
      image: '/images/houses/portraits/hufflepuff/nymphadora-tonks.webp',
    },
    {
      name: 'Newton Artemis Fido Scamander',
      knownAs: 'Newt Scamander',
      image: '/images/houses/portraits/hufflepuff/newton-scamander.webp',
    },
    {
      name: 'Hannah Abbott',
      knownAs: 'Hannah Abbott',
      image: '/images/houses/portraits/hufflepuff/hannah-abbott.webp',
    },
    {
      name: 'Leanne',
      knownAs: 'Leanne',
      image: '/images/houses/portraits/hufflepuff/leanne.webp',
    },
    {
      name: 'Ernest Macmillan',
      knownAs: 'Ernie Macmillan',
      image: '/images/houses/portraits/hufflepuff/ernest-macmillan.webp',
    },
    {
      name: 'Pomona Sprout',
      knownAs: 'Pomona Sprout',
      image: '/images/houses/portraits/hufflepuff/pomona-sprout.webp',
      focus: 'center 12%',
    },
    {
      name: 'The Fat Friar',
      knownAs: 'The Fat Friar',
      image: '/images/houses/portraits/hufflepuff/fat-friar.webp',
    },
  ],
}

// Evlerin yerel arma görselleri (şeffaf PNG → WebP) ve kurucu portreleri
export const houseCrestImage = (id) => '/images/houses/crests/' + id + '.webp'
export const founderImage = (id) => '/images/houses/founders/' + id + '.webp'
