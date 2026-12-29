/** Encouraging Bible verses, optional source for the home affirmation.
 *  German wording = Luther 1912, English = KJV — both public domain. */
export interface Verse {
  de: { text: string; ref: string }
  en: { text: string; ref: string }
}

export const BIBLE_VERSES: Verse[] = [
  {
    de: { text: 'Ich vermag alles durch den, der mich mächtig macht, Christus.', ref: 'Philipper 4,13' },
    en: { text: 'I can do all things through Christ which strengtheneth me.', ref: 'Philippians 4:13' },
  },
  {
    de: { text: 'Der HERR ist mein Hirte; mir wird nichts mangeln.', ref: 'Psalm 23,1' },
    en: { text: 'The LORD is my shepherd; I shall not want.', ref: 'Psalm 23:1' },
  },
  {
    de: { text: 'Fürchte dich nicht, ich bin mit dir; weiche nicht, denn ich bin dein Gott.', ref: 'Jesaja 41,10' },
    en: { text: 'Fear thou not; for I am with thee: be not dismayed; for I am thy God.', ref: 'Isaiah 41:10' },
  },
  {
    de: { text: 'Sei getrost und unverzagt; denn der HERR, dein Gott, ist mit dir in allem, was du tun wirst.', ref: 'Josua 1,9' },
    en: { text: 'Be strong and of a good courage; for the LORD thy God is with thee whithersoever thou goest.', ref: 'Joshua 1:9' },
  },
  {
    de: { text: 'Gott ist unsre Zuversicht und Stärke, eine Hilfe in den großen Nöten.', ref: 'Psalm 46,2' },
    en: { text: 'God is our refuge and strength, a very present help in trouble.', ref: 'Psalm 46:1' },
  },
  {
    de: { text: 'Ich weiß wohl, was ich für Gedanken über euch habe: Gedanken des Friedens und nicht des Leides.', ref: 'Jeremia 29,11' },
    en: { text: 'For I know the thoughts that I think toward you, thoughts of peace, and not of evil.', ref: 'Jeremiah 29:11' },
  },
  {
    de: { text: 'Kommet her zu mir alle, die ihr mühselig und beladen seid; ich will euch erquicken.', ref: 'Matthäus 11,28' },
    en: { text: 'Come unto me, all ye that labour and are heavy laden, and I will give you rest.', ref: 'Matthew 11:28' },
  },
  {
    de: { text: 'Dies ist der Tag, den der HERR macht; lasst uns freuen und fröhlich an ihm sein.', ref: 'Psalm 118,24' },
    en: { text: 'This is the day which the LORD hath made; we will rejoice and be glad in it.', ref: 'Psalm 118:24' },
  },
  {
    de: { text: 'Verlass dich auf den HERRN von ganzem Herzen und verlass dich nicht auf deinen Verstand.', ref: 'Sprüche 3,5' },
    en: { text: 'Trust in the LORD with all thine heart; and lean not unto thine own understanding.', ref: 'Proverbs 3:5' },
  },
  {
    de: { text: 'Ich danke dir dafür, dass ich wunderbar gemacht bin.', ref: 'Psalm 139,14' },
    en: { text: 'I will praise thee; for I am fearfully and wonderfully made.', ref: 'Psalm 139:14' },
  },
  {
    de: { text: 'Die Güte des HERRN ist’s, dass wir nicht gar aus sind; seine Barmherzigkeit ist alle Morgen neu.', ref: 'Klagelieder 3,22-23' },
    en: { text: 'It is of the LORD’s mercies that we are not consumed, because his compassions fail not. They are new every morning.', ref: 'Lamentations 3:22-23' },
  },
  {
    de: { text: 'Der HERR ist mein Licht und mein Heil; vor wem sollte ich mich fürchten?', ref: 'Psalm 27,1' },
    en: { text: 'The LORD is my light and my salvation; whom shall I fear?', ref: 'Psalm 27:1' },
  },
  {
    de: { text: 'Wir wissen, dass denen, die Gott lieben, alle Dinge zum Besten dienen.', ref: 'Römer 8,28' },
    en: { text: 'And we know that all things work together for good to them that love God.', ref: 'Romans 8:28' },
  },
  {
    de: { text: 'Die auf den HERRN harren, kriegen neue Kraft, dass sie auffahren mit Flügeln wie Adler.', ref: 'Jesaja 40,31' },
    en: { text: 'They that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles.', ref: 'Isaiah 40:31' },
  },
  {
    de: { text: 'Gott hat uns nicht gegeben den Geist der Furcht, sondern der Kraft und der Liebe und der Besonnenheit.', ref: '2. Timotheus 1,7' },
    en: { text: 'For God hath not given us the spirit of fear; but of power, and of love, and of a sound mind.', ref: '2 Timothy 1:7' },
  },
  {
    de: { text: 'Sorget nichts, sondern in allen Dingen lasset eure Bitten im Gebet kund werden vor Gott.', ref: 'Philipper 4,6' },
    en: { text: 'Be careful for nothing; but in every thing by prayer let your requests be made known unto God.', ref: 'Philippians 4:6' },
  },
  {
    de: { text: 'Alle eure Sorge werfet auf ihn; denn er sorgt für euch.', ref: '1. Petrus 5,7' },
    en: { text: 'Casting all your care upon him; for he careth for you.', ref: '1 Peter 5:7' },
  },
  {
    de: { text: 'Der HERR segne dich und behüte dich; der HERR lasse sein Angesicht leuchten über dir.', ref: '4. Mose 6,24-25' },
    en: { text: 'The LORD bless thee, and keep thee: the LORD make his face shine upon thee.', ref: 'Numbers 6:24-25' },
  },
  {
    de: { text: 'Befiehl dem HERRN deine Wege und hoffe auf ihn; er wird’s wohl machen.', ref: 'Psalm 37,5' },
    en: { text: 'Commit thy way unto the LORD; trust also in him; and he shall bring it to pass.', ref: 'Psalm 37:5' },
  },
  {
    de: { text: 'Siehe, ich habe dir geboten, dass du getrost und freudig seist.', ref: 'Josua 1,9' },
    en: { text: 'Have not I commanded thee? Be strong and of a good courage.', ref: 'Joshua 1:9' },
  },
]
