// Characters sayfasındaki "Enchanted Portrait Gallery" için seçilmiş 27 önemli karakter.
//
// Bu dosyada karakter BİLGİSİ yoktur — yalnızca hangi kayıtların gösterileceği yazılıdır.
// Asıl veriler (görsel, ev, tür, slug…) PotterDB API'den gelir.
//
//   name    → PotterDB'deki adın BİREBİR aynısı (API'de filter[name_in] ile aranır)
//   knownAs → okurun bildiği kısa ad (çerçevenin altındaki pirinç plakada yazar)
//   focus   → (isteğe bağlı) fotoğrafın hangi kısmı ortada kalsın (CSS object-position).
//             Varsayılan 'center 18%': yüzler genelde fotoğrafın üst kısmında olduğundan.
//   frame   → (isteğe bağlı) çerçeve şekli 'rect' | 'arch' | 'oval'. Verilmezse sırayla seçilir;
//             yüzü fotoğrafın en üstünde olanlarda oval çerçeve başı keseceği için elle seçilir.
//
// Sıra, galerideki sıradır.
export const FEATURED_CHARACTERS = [
  { name: 'Harry James Potter', knownAs: 'Harry Potter' },
  { name: 'Hermione Jean Granger', knownAs: 'Hermione Granger' },
  { name: 'Ronald Bilius Weasley', knownAs: 'Ron Weasley' },
  { name: 'Albus Percival Wulfric Brian Dumbledore', knownAs: 'Albus Dumbledore' },
  { name: 'Severus Snape', knownAs: 'Severus Snape' },
  { name: 'Minerva McGonagall', knownAs: 'Minerva McGonagall' },
  { name: 'Rubeus Hagrid', knownAs: 'Rubeus Hagrid' },
  { name: 'Draco Lucius Malfoy', knownAs: 'Draco Malfoy' },
  { name: 'Tom Marvolo Riddle', knownAs: 'Lord Voldemort' },
  { name: 'Sirius Black III', knownAs: 'Sirius Black' },
  { name: 'Remus John Lupin', knownAs: 'Remus Lupin' },
  { name: 'Bellatrix Lestrange (née Black)', knownAs: 'Bellatrix Lestrange' },
  { name: 'Luna Scamander (née Lovegood)', knownAs: 'Luna Lovegood' },
  { name: 'Neville Longbottom', knownAs: 'Neville Longbottom' },
  { name: 'Ginevra Molly Potter (née Weasley)', knownAs: 'Ginny Weasley' },
  { name: 'Fred Weasley I', knownAs: 'Fred Weasley' },
  { name: 'George Weasley', knownAs: 'George Weasley' },
  { name: 'Molly Weasley (née Prewett)', knownAs: 'Molly Weasley' },
  { name: 'Arthur Weasley', knownAs: 'Arthur Weasley' },
  { name: 'Dobby', knownAs: 'Dobby' },
  { name: 'Lucius Malfoy', knownAs: 'Lucius Malfoy' },
  { name: 'Dolores Jane Umbridge', knownAs: 'Dolores Umbridge' },
  { name: 'Cedric Diggory', knownAs: 'Cedric Diggory' },
  { name: 'Cho Chang', knownAs: 'Cho Chang' },
  { name: 'Alastor Moody', knownAs: 'Mad-Eye Moody' },
  { name: 'Filius Flitwick', knownAs: 'Filius Flitwick' },
  { name: 'Horace Eugene Flaccus Slughorn', knownAs: 'Horace Slughorn', frame: 'rect', focus: 'center top' },
]
