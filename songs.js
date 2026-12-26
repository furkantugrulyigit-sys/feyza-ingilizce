// Sözler burada yok: kullanıcı kendisi yapıştırır, cihazında kalır.
window.SONGS=`Perfect|Ed Sheeran|Kolay|Çocukluktan beri tanıdığı kişiye duyduğu sevgiyi anlatan yavaş bir şarkı.
Photograph|Ed Sheeran|Kolay|Uzaktaki sevdiğini bir fotoğrafla yanında taşımak üzerine.
A Thousand Years|Christina Perri|Kolay|Birini çok uzun zaman beklemeyi anlatan, tane tane söylenen bir şarkı.
Count on Me|Bruno Mars|Kolay|Gerçek arkadaşlık: başın sıkışınca bana güvenebilirsin, diyor.
Just the Way You Are|Bruno Mars|Kolay|Olduğun hâlinle harikasın, hiç değişme, diyen bir şarkı.
Let It Be|The Beatles|Kolay|Zor zamanlarda sakin kalıp akışına bırakmayı öğütlüyor.
Yesterday|The Beatles|Kolay|Her şeyin kolay olduğu düne duyulan özlem. Geçmiş zaman için birebir.
Imagine|John Lennon|Kolay|Savaşsız, sınırsız, barış içinde bir dünya hayali.
Stand by Me|Ben E. King|Kolay|Ne olursa olsun yanımda kal, diyen kısa ve tekrarlı bir klasik.
What a Wonderful World|Louis Armstrong|Kolay|Ağaçlar, gökkuşağı, dost selamları: dünyanın güzellikleri.
I Have a Dream|ABBA|Kolay|Hayal kurmanın insana verdiği güç üzerine, çok net söylenen bir şarkı.
Dancing Queen|ABBA|Kolay|Cuma gecesi, müzik ve dans eden genç bir kız.
Yellow|Coldplay|Kolay|Kısa cümleli, yavaş bir sevgi şarkısı.
Fix You|Coldplay|Kolay|Üzgün olan birine destek olmak üzerine, ağır tempolu bir şarkı.
My Heart Will Go On|Celine Dion|Kolay|Titanic filminin şarkısı: sevgi mesafeyle bitmez.
Someone Like You|Adele|Orta|Eski bir aşkı geride bırakmaya çalışmak üzerine, piyano eşliğinde.
Hello|Adele|Orta|Yıllar sonra birini arayıp özür dilemeyi anlatıyor.
Flowers|Miley Cyrus|Orta|Kendi kendine yetmek ve kendini sevmek üzerine.
Love Story|Taylor Swift|Orta|Romeo ve Juliet'i mutlu sonla yeniden anlatan bir hikâye.
You Belong with Me|Taylor Swift|Orta|Arkadaşına gizlice âşık bir lise öğrencisinin günlük dili.
Firework|Katy Perry|Orta|İçindeki ışığı göster, diyen cesaret verici bir şarkı.
Roar|Katy Perry|Orta|Susmayı bırakıp güçlü durmayı anlatıyor.
Memories|Maroon 5|Orta|Kaybettiklerimizi güzel anılarla hatırlamak üzerine.
I'm Yours|Jason Mraz|Orta|Neşeli ve rahat bir şarkı: hayatı fazla zorlaştırma.
All of Me|John Legend|Orta|Birini kusurlarıyla birlikte sevmek üzerine.
Unwritten|Natasha Bedingfield|Orta|Hayat boş bir sayfa, hikâyeni sen yazarsın.
Never Gonna Give You Up|Rick Astley|Orta|Seni asla bırakmam, üzmem: "never gonna" kalıbını ezberletir.
Let It Go|Idina Menzel|Orta|Frozen filminden: korkmayı bırakıp kendin olmak.
How Far I'll Go|Auli'i Cravalho|Orta|Moana filminden: denizin ötesini merak eden bir kız.
Something Just Like This|The Chainsmokers, Coldplay|Orta|Süper kahraman olmaya gerek yok, yanımda ol yeter.`.split('\n').map((l,i)=>{const[title,artist,level,about]=l.split('|');return{id:'s'+(i+1),title,artist,level,about}});
