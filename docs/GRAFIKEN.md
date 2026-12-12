# Aethelgard – Grafik-Leitfaden & Nano-Banana-Prompts

Die Prompts sind auf **Englisch**, weil Nano Banana damit spürbar zuverlässiger arbeitet.
Die Bilder kannst du einfach im Chat hochladen, schneiden, freistellen und einbauen übernehme ich.

---

## 0. Drei Regeln, die über die Qualität entscheiden

1. **Referenzbild mitgeben.** Lade bei *jedem* neuen Bild ein bereits gutes Bild als Stil-Referenz mit hoch
   (z. B. den Eiskobold-Bogen). Bei einer Figur, die es schon gibt: deren Idle-Bild als Referenz.
   Das ist der wichtigste Trick, damit 50 Monster später wie *ein* Spiel aussehen.
2. **Ein Bild = eine Figur = 4 Posen in einer Reihe.** Ganze Bögen mit 9 Monstern gehen zwar (dein Beispiel hat super funktioniert),
   aber einzeln wird jede Figur detailreicher und konsistenter.
3. **Effekte bleiben am Körper.** Feuerbälle, Schwertbögen usw. müssen die Figur berühren, sonst hält mein Schneidewerkzeug
   sie für ein eigenes Objekt. Zwischen den Posen: viel leerer Platz.

---

## 1. Stil-Bibel (wird an jeden Figuren-Prompt angehängt)

Mein Vorschlag nach deinen Beispielbildern:
- **Figuren:** wie dein Monsterbogen – kräftige dunkelbraune Outlines, weiche Cel-Schattierung, Chibi-Proportionen
  (Kopf ca. 1/3 der Körpergröße), große ausdrucksstarke Augen. Gut lesbar auch winzig auf dem Handy.
- **Hintergründe:** wie deine Karte/Arena – gemalter Storybook-Stil, aber **in der Dämmerung** (blaue Stunde)
  mit warmen Lichtquellen. Etwas ruhiger und dunkler als die Figuren, damit die Figuren davor „poppen“.
- **Stimmung pro Akt:** Akt 1 Spätnachmittag/goldene Stunde → Akt 3 blaue Stunde → Akt 6 Nacht mit Mond.
  So wird es spürbar düsterer, je weiter man kommt, bleibt aber märchenhaft.

```
STYLE: cute chibi fantasy game sprite, 2.5-head proportions, big expressive eyes,
thick clean dark-brown outlines, soft cel shading with gentle gradients, subtle warm rim light,
rich but slightly muted twilight color palette with glowing accents, high detail, crisp edges,
consistent with the reference image. No text, no labels, no frame, no ground shadow, no floor.
```

**Hintergrund für Figuren-Bilder:**
`plain flat solid light warm-grey background (#E6E2D6), perfectly uniform, no gradient, no texture`
→ Bei sehr hellen Figuren (Eis, Geister, weiß): stattdessen `plain flat solid magenta background (#FF00FF)`.

---

## 2. Figuren-Steckbriefe (immer gleich verwenden!)

| Name | Beschreibung (in die Prompts kopieren) |
|---|---|
| **Bram** | `a stocky chibi treant guardian made of dark oak bark, patches of soft green moss on shoulders and head, small glowing amber eyes, a tiny mushroom sprouting from his shoulder, carries a big round oak-wood shield with iron rim and rune, a moss-covered brass lantern glowing warm green-gold hangs from his belt` |
| **Lyra** | `a small chibi owl-girl arcanist with cream and grey feathers, feathery ear tufts, huge round golden owl eyes, a wide-brimmed midnight-blue witch hat embroidered with tiny gold stars, feathered cape, holds a slender staff with a glowing violet crystal, a floating open spellbook with glowing teal runes hovers next to her` |
| **Pippa** | `a cheerful chibi mushroom-girl alchemist wearing a big red fly-agaric mushroom cap with white spots as a hat, rosy cheeks, brown leather apron full of pouches and tiny vials, holds a round flask with a glowing mint-green spore potion, little glowing spores float around her` |
| **Kael** | `a nimble chibi fox-boy blade dancer with orange and white fur, big fluffy fox tail, a long forest-green scarf fluttering behind him, light brown leather armor, wields two curved silver daggers, sly confident grin` |
| **Funkenkobold** | `a small chibi kobold miner with grey-green skin and big pointy ears, a mining helmet with a lit candle on top, a crystal-tipped pickaxe, a little sack of glowing gemstones on his belt, mischievous grin` |
| **Bernsteinwächter** (Boss) | `a huge chibi golem boss made of mossy grey stone blocks and large translucent amber crystals, a glowing orange rune-core in its chest, carved runes on its arms, holds a massive stone staff topped with an amber crystal, slow and mighty` |

---

## 3. Prompt-Vorlagen

### 3.1 Kampf-Sprite (4 Posen) – pro Held/Monster
Format **16:9**. Dateiname beim Hochladen egal, sag mir nur, wer es ist.

```
Character sprite sheet for a mobile auto-battler game.
CHARACTER: [Steckbrief einfügen]
Show the SAME character 4 times in ONE horizontal row, evenly spaced with wide empty space between them,
all the same size, full body visible, 3/4 view facing slightly to the right:
1) IDLE – standing ready, relaxed confident stance, weapon held ready
2) ATTACK – dynamic mid-attack pose, [Waffe/Zauber] in action, a small effect (slash arc / magic burst) directly attached to the weapon
3) HIT – flinching backwards from a hit, eyes squeezed shut, small sweat drops
4) DEFEATED – lying flat on the ground knocked out, swirly eyes, comedic and cute, not gory
[STYLE aus Abschnitt 1 einfügen]
[Hintergrund aus Abschnitt 1 einfügen]
```
Tipp: Wenn eine Pose misslingt (z. B. Drache liegt nicht bei „Defeated“, wie im Beispielbogen): nur diese Pose neu erzeugen lassen –
„Keep poses 1-3 exactly, redo pose 4 so that he lies on the ground knocked out.“

### 3.2 Helden-Porträt – pro Held
Format **1:1**. Wird rund zugeschnitten (Heldenkarten, Teamleiste).

```
Square character portrait (head and shoulders) of the same character as in the reference image:
[Steckbrief einfügen]
Centered, looking slightly to the right, friendly characterful expression, soft warm rim light from a lantern,
dark violet-blue vignette background with a few glowing fireflies, painterly storybook chibi style matching the reference.
No text, no frame.
```

### 3.3 Titelbild
Format **9:16**.

```
Vertical mobile game title screen illustration, no text, no logo.
A fairy-tale fantasy landscape at twilight (blue hour): an old stone fortress with glowing amber windows on a cliff above
the clouds in the upper third, misty valley, winding path with tiny glowing lanterns, a mossy ruined arch and giant
glowing mushrooms in the foreground, first stars and a pale moon in a deep blue-violet sky, fireflies.
Leave calm empty sky in the top 30% for a logo and keep the bottom 25% darker and calm for menu buttons.
Hand-painted storybook style, cozy but mysterious, warm light sources against cool shadows.
```

### 3.4 Dorf „Mooswinkel“
Format **9:16**. Wichtig: drei klar unterscheidbare Gebäude.

```
Vertical illustrated scene of a small cozy fantasy village in a forest clearing at dusk, seen from a high 3/4 angle,
hand-painted storybook style matching the reference map. Three clearly distinct buildings, well separated:
LEFT: a blacksmith forge with a stone chimney, glowing orange forge fire and an anvil outside;
CENTER-BOTTOM: an alchemist hut with a roof shaped like a big red spotted mushroom, green glowing windows and a bubbling cauldron;
RIGHT: a large timber guild hall with a hanging banner and warm lit windows.
A little creek with a wooden bridge, lantern posts, fireflies, mist between the trees, blue-violet sky.
Keep the top 15% calm (sky/treetops). No text.
```
Später (optional, aber sehr schön): jedes Gebäude einzeln freigestellt in **3 Ausbaustufen** (klein, ausgebaut, prächtig),
dann wächst das Dorf sichtbar mit.

### 3.5 Weltkarte in Dämmerung (Bearbeitung deines vorhandenen Bildes)
Deine Karte hochladen und:

```
Keep the exact same map: identical composition, paths, buildings, bridges and positions. Change only lighting and mood
to early twilight / blue hour: deep blue-violet sky, long cool shadows, warm glowing windows, torches and campfire,
glowing mushrooms in the forest, crystals in the cave glowing brightly, fireflies, soft mist in the valleys.
Keep the hand-drawn storybook style.
```

### 3.6 Kampf-Arena – pro Gebiet
Format **9:16**. **Ohne Raster**, das Raster zeichnet das Spiel selbst, damit es genau zu den Feldern passt.

```
Vertical battle arena background for a mobile auto-battler, top-down view tilted about 60 degrees.
[GEBIET, z. B.: a forest clearing with ancient mossy stone ruins, giant trees, glowing mushrooms]
The central 75% of the image is a large, flat, open, evenly lit and uncluttered ground area
(mossy flagstones) with NO grid, NO tiles, NO objects on it. Decorations only along the edges.
Twilight lighting, warm glowing accents, soft mist. Hand-painted storybook style matching the reference. No characters, no text.
```
Gebiete: Flüsterwald (Wald/Ruinen), Kristallgrotte (Höhle, leuchtende Kristalle), Aschewacht (Turmruine, Glut),
Mondruinen (Mondlicht, Säulen), Frostpass (Schnee, Eis), Bernsteinfeste (Burghof, Gold, Bernstein).

### 3.7 Gegenstands-Icons
Format **1:1**, 3×3 Icons pro Bild.

```
A 3x3 grid of fantasy RPG item icons on a plain flat solid light warm-grey background, every icon clearly separated
with wide empty space, each icon centered in its cell, same size and same lighting:
[Liste, z. B.: oak sword, round bark shield, star crystal staff, rune ring with teal gem, amber amulet,
glowing green potion, moonherb, gold coin, amber gemstone]
Chibi game icon style, thick dark outlines, soft cel shading, slight glow on magical items. No text.
```

---

## 4. Reihenfolge – was ich wann brauche

**Jetzt (Menüs & Optik):**
1. Titelbild (3.3)
2. Dorf (3.4)
3. Weltkarte in Dämmerung (3.5)
4. 4 Helden-Porträts (3.2) – Bram, Lyra, Pippa, Kael

**Danach (Kampfbildschirm):**
5. 4 Helden-Sprites (3.1)
6. Funkenkobold + Bernsteinwächter-Sprites (3.1)
7. Arena Flüsterwald (3.6)

**Später:**
8. Item-Icons (3.7) – bis dahin zeichne ich sie selbst
9. weitere Arenen, Gebäude-Ausbaustufen, neue Helden/Monster

**Selbst gebaut im Code (kein Bild nötig):** Buttons, Rahmen, Leisten, UI-Icons, Lebensbalken, Schadenszahlen,
Partikel (Glühwürmchen, Funken, Treffer-Blitze) und die Bewegungs-Animationen (Atmen, Ausholen, Zurückzucken, Umfallen).
Deshalb reichen **4 Posen pro Figur**, mehr Einzelbilder bräuchte es nur für echte Frame-Animation, und die
wird mit KI-Bildern meist unruhig, weil jedes Bild minimal anders aussieht.
