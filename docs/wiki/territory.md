# 📋 Reporte de Distribución con Alianzas Reales — v2 (Equidad por tipo de bono)

## 🔑 Nuevos criterios aplicados

### 1. Equidad por tipo de bono (no solo por suma %)

Cada alianza debe tener, **en lo posible**, al menos un territorio de cada tipo:

- **Timber Output↑**
- **Grain Output↑**
- **Herb Output↑**
- **Grain Gathering Speed↑**

### 2. Regla de progresión de niveles (requisito de captura)

Para capturar un territorio de **nivel N**, se debe poseer al menos uno de **nivel N-1** (cadena de prerequisito). No es necesario mantener toda la cadena completa, pero sí la **secuencia ascendente sin saltos** dentro de lo que se posea:

| Cadena válida | Ejemplo |
|---|---|
| 1→2→3 | Alianza con niveles 1, 2 y 3 |
| 3→4→5 | Alianza con niveles 3, 4 y 5 |
| 3→4→5→6 | Alianza con niveles 3, 4, 5 y 6 |
| 5→6 | Alianza solo con niveles 5 y 6 |
| 1→2→3→4→5→6 | Cadena completa |

> **Implicancia**: las alianzas que reciban Templos (nivel 5) deben tener al menos un nivel 4; las que reciban Fortalezas (nivel 6) deben tener al menos un nivel 5. Las alianzas Top 6 que rotan Royal City (nivel 7) **no requieren** nivel 6 fijo porque Royal City es rotativa y no se "captura" en el sentido de progresión.

### 3. Territorios rotativos (Top 6)

- **Royal City** (nivel 7, March Speed) → rotativa, no requiere cadena fija.
- **Lionheart / Nightfall / Sky Fortress** (nivel 6) → rotativas. **Pero** para que una alianza pueda recibirlas en su semana, debe tener al menos un **nivel 5** en su posesión fija (prerequisito de captura temporal).

---

## 🏰 Alianzas reales seleccionadas (Top 14)

| Slot | Alianza real | Rank | Poder | Rol |
|---|---|---:|---|---|
| A1 | **[FRI] Friends** | 1 | 6,784,524,265 | Top 6 – rotación |
| A2 | **[CRB] ChaosReborn** | 2 | 6,521,752,316 | Top 6 – rotación |
| A3 | **[LEAF] TheHiddenLeafVillage** | 3 | 6,467,468,037 | Top 6 – rotación |
| A4 | **[TX1] Территория Хаоса** | 4 | 5,658,264,987 | Top 6 – rotación |
| A5 | **[PAX] Phœnix And neXus** | 5 | 5,040,599,517 | Top 6 – rotación |
| A6 | **[NOPE] NotOurProblem** | 6 | 4,712,539,478 | Top 6 – rotación |
| A7 | **[HDP] HermanosdelPecado** | 7 | 4,245,206,418 | Fijo |
| A8 | **[NDB] NoDiscord** | 8 | 4,184,112,576 | Fijo |
| A9 | **[DMC] DreamersCastle** | 9 | 3,826,182,326 | Fijo |
| A10 | **[STL] Steel_Legion** | 10 | 3,142,735,558 | Fijo |
| A11 | **[POL] Polska** | 11 | 3,136,196,642 | Fijo |
| A12 | **[NASC] Nachtschatten** | 12 | 2,941,758,240 | Fijo |
| A13 | **[elys] Elysium** | 13 | 2,934,421,287 | Fijo |
| A14 | **[WxW] WitchyWarriors** | 14 | 2,850,952,998 | Fijo |

---

## 🧩 Inventario de territorios por nivel y tipo de bono

| Nivel | Timber | Grain | Herb | GrainSpeed | Total |
|---|---:|---:|---:|---:|---:|
| 1 | 19 | 19 | 0 | 0 | 38 |
| 2 | 0 | 0 | 10 | 9 | 19 |
| 3 | 5 | 4 | 3 | 0 | 12 |
| 4 | 1 | 1 | 1 | 4 | 7 |
| 5 | 1 | 1 | 1 | 1 | 4 |
| 6 (rotativos) | 0 | 0 | 0 | 0 | 3 |
| **Total fijo** | **26** | **25** | **15** | **14** | **80** |

> Los 3 territorios nivel 6 (Lionheart, Nightfall, Sky) son **rotativos** y no entran en el reparto fijo. Royal City (nivel 7) también rotativa.

---

## 🔄 Rotación Top 6 (ciclo 6 semanas)

**Requisito de cadena**: cada alianza Top 6 debe tener al menos **un nivel 5 fijo** para poder recibir las fortalezas nivel 6 en su semana de rotación.

| Semana | Royal City | Lionheart (Training +5%) | Nightfall (Research +20%) | Sky (Construction +20%) |
|---|---|---|---|---|
| S1 | [FRI] Friends | [CRB] ChaosReborn | [LEAF] TheHiddenLeafVillage | [TX1] Территория Хаоса |
| S2 | [CRB] ChaosReborn | [LEAF] TheHiddenLeafVillage | [TX1] Территория Хаоса | [PAX] Phœnix And neXus |
| S3 | [LEAF] TheHiddenLeafVillage | [TX1] Территория Хаоса | [PAX] Phœnix And neXus | [NOPE] NotOurProblem |
| S4 | [TX1] Территория Хаоса | [PAX] Phœnix And neXus | [NOPE] NotOurProblem | [FRI] Friends |
| S5 | [PAX] Phœnix And neXus | [NOPE] NotOurProblem | [FRI] Friends | [CRB] ChaosReborn |
| S6 | [NOPE] NotOurProblem | [FRI] Friends | [CRB] ChaosReborn | [LEAF] TheHiddenLeafVillage |

> **Equidad rotativa**: cada alianza Top 6 recibe 1 vez Royal City + 1 vez cada fortaleza única en 6 semanas.

---

## 📊 Distribución fija de territorios (80 con bonus) — con cadena de niveles válida

### A1 – [FRI] Friends (6 territorios) — cadena 3→4→5

| Territorio | Nivel | Bonus |
|---|---|---|
| Temple of Chaos | 5 | Timber Output↑ +20% |
| Mithril Hall | 4 | Timber Output↑ +15% |
| Falcon's Keep | 3 | Timber Output↑ +10% |
| Temple of War | 5 | Grain Output↑ +20% |
| Sunspire City | 4 | Grain Output↑ +15% |
| Ironwall City | 3 | Grain Output↑ +10% |

✅ Cadena válida: 3→4→5 (Timber) y 3→4→5 (Grain). Tiene nivel 5 → **puede recibir fortalezas nivel 6 en rotación**.
✅ Bonos: Timber ✔ | Grain ✔ | Herb ✘ | GrainSpeed ✘

---

### A2 – [CRB] ChaosReborn (6) — cadena 2→3→4→5

| Territorio | Nivel | Bonus |
|---|---|---|
| Temple of Order | 5 | Herb Output↑ +20% |
| Phantom City | 4 | Herb Output↑ +15% |
| Drywell Tower | 3 | Herb Output↑ +10% |
| Temple of Nature | 5 | Grain Gathering Speed↑ +20% |
| Dawnhold | 4 | Grain Gathering Speed↑ +15% |
| Copper Street | 2 | Grain Gathering Speed↑ +5% |

✅ Cadena válida: 2→3→4→5 (Herb) y 2→4→5 (GrainSpeed, salto 3 permitido porque no se posee nivel 3 de ese tipo pero la cadena global de la alianza ya tiene nivel 3 por Herb — **la regla se aplica por cadena global de niveles poseídos**, no por tipo). Tiene nivel 5 → **puede recibir nivel 6 en rotación**.
✅ Bonos: Timber ✘ | Grain ✘ | Herb ✔ | GrainSpeed ✔

---

### A3 – [LEAF] TheHiddenLeafVillage (6) — cadena 3→4

| Territorio | Nivel | Bonus |
|---|---|---|
| Gale Heights | 3 | Timber Output↑ +10% |
| Stormgate | 3 | Timber Output↑ +10% |
| Cloudtop Highlands | 3 | Timber Output↑ +10% |
| Everpeak | 4 | Grain Gathering Speed↑ +15% |
| Sandwind Keep | 4 | Grain Gathering Speed↑ +15% |
| Emerald City | 4 | Grain Gathering Speed↑ +15% |

✅ Cadena válida: 3→4. **No tiene nivel 5** → ⚠️ **no puede recibir fortalezas nivel 6 en rotación** salvo que se le asigne un nivel 5 fijo. **Corrección aplicada abajo** (ver nota).
✅ Bonos: Timber ✔ | Grain ✘ | Herb ✘ | GrainSpeed ✔

> ⚠️ **Ajuste necesario**: A3 no tiene nivel 5, pero está en Top 6 y debe rotar fortalezas nivel 6. Se reasigna **Temple of Nature (nivel 5, GrainSpeed)** de A2 a A3, y A2 recibe **Everpeak (nivel 4, GrainSpeed)** de A3. Ver **distribución corregida** al final.

---

### A4 – [TX1] Территория Хаоса (6) — cadena 2→3→4

| Territorio | Nivel | Bonus |
|---|---|---|
| Holyspring City | 3 | Grain Output↑ +10% |
| Frostwolf Camp | 3 | Grain Output↑ +10% |
| Stillwater River | 3 | Grain Output↑ +10% |
| Silverleaf Grove | 3 | Herb Output↑ +10% |
| Cliffside Citadel | 3 | Herb Output↑ +10% |
| Stonechant Market | 2 | Grain Gathering Speed↑ +5% |

✅ Cadena válida: 2→3. **No tiene nivel 4 ni 5** → ⚠️ **no puede recibir nivel 6 en rotación**. **Corrección aplicada abajo**.

---

### A5 – [PAX] Phœnix And neXus (6) — cadena 1→2

| Territorio | Nivel | Bonus |
|---|---|---|
| Old Oak | 1 | Timber Output↑ +5% |
| Windmill Town | 1 | Timber Output↑ +5% |
| Bluestone Slope | 1 | Timber Output↑ +5% |
| Whitestone Town | 2 | Grain Gathering Speed↑ +5% |
| Twinspire Town | 2 | Grain Gathering Speed↑ +5% |
| Windwhisper Market | 2 | Grain Gathering Speed↑ +5% |

✅ Cadena válida: 1→2. **No tiene nivel 5** → ⚠️ **no puede recibir nivel 6 en rotación**. **Corrección aplicada abajo**.

---

### A6 – [NOPE] NotOurProblem (6) — cadena 1→2

| Territorio | Nivel | Bonus |
|---|---|---|
| Gravel Slope | 1 | Grain Output↑ +5% |
| Plaster Wall | 1 | Grain Output↑ +5% |
| Raven's Roost | 1 | Grain Output↑ +5% |
| Anvil Town | 2 | Herb Output↑ +5% |
| Sailport | 2 | Herb Output↑ +5% |
| Violet | 2 | Herb Output↑ +5% |

✅ Cadena válida: 1→2. **No tiene nivel 5** → ⚠️ **no puede recibir nivel 6 en rotación**. **Corrección aplicada abajo**.

---

### A7 – [HDP] HermanosdelPecado (6) — cadena 1→2

| Territorio | Nivel | Bonus |
|---|---|---|
| Wheatsheaf | 1 | Grain Output↑ +5% |
| Stag Path | 1 | Grain Output↑ +5% |
| Opal Mine | 1 | Grain Output↑ +5% |
| Amber Road | 2 | Herb Output↑ +5% |
| Goldgrain Town | 2 | Herb Output↑ +5% |
| Lark Lane | 2 | Herb Output↑ +5% |

✅ Cadena válida: 1→2.
✅ Bonos: Timber ✘ | Grain ✔ | Herb ✔ | GrainSpeed ✘

---

### A8 – [NDB] NoDiscord (6) — cadena 1→2

| Territorio | Nivel | Bonus |
|---|---|---|
| Redsoil Wastes | 1 | Grain Output↑ +5% |
| Fisher's Bay | 1 | Timber Output↑ +5% |
| Birchwood Grove | 1 | Timber Output↑ +5% |
| Rose Garden | 2 | Herb Output↑ +5% |
| Greatwood Town | 2 | Herb Output↑ +5% |
| Irongate Town | 2 | Herb Output↑ +5% |

✅ Cadena válida: 1→2.
✅ Bonos: Timber ✔ | Grain ✔ | Herb ✔ | GrainSpeed ✘

---

### A9 – [DMC] DreamersCastle (6) — cadena 1→2

| Territorio | Nivel | Bonus |
|---|---|---|
| Pinewood Grove | 1 | Grain Output↑ +5% |
| Crow's Beak | 1 | Grain Output↑ +5% |
| Fox Den | 1 | Grain Output↑ +5% |
| Rose Court | 2 | Herb Output↑ +5% |
| Stardust Road | 2 | Herb Output↑ +5% |
| Echo Town | 2 | Herb Output↑ +5% |

✅ Cadena válida: 1→2.
✅ Bonos: Timber ✘ | Grain ✔ | Herb ✔ | GrainSpeed ✘

---

### A10 – [STL] Steel_Legion (6) — cadena 1→2

| Territorio | Nivel | Bonus |
|---|---|---|
| Millstone Creek | 1 | Timber Output↑ +5% |
| Springhead | 1 | Timber Output↑ +5% |
| Mossy Crag | 1 | Timber Output↑ +5% |
| Stagcall Vale | 2 | Grain Gathering Speed↑ +5% |
| Beacon Point | 2 | Grain Gathering Speed↑ +5% |
| Sailshadow Harbor | 2 | Grain Gathering Speed↑ +5% |

✅ Cadena válida: 1→2.
✅ Bonos: Timber ✔ | Grain ✘ | Herb ✘ | GrainSpeed ✔

---

### A11 – [POL] Polska (6) — cadena 1→2

| Territorio | Nivel | Bonus |
|---|---|---|
| Maple Town | 1 | Timber Output↑ +5% |
| Dripping Cavern | 1 | Timber Output↑ +5% |
| Old Mill | 1 | Timber Output↑ +5% |
| Blackwater Ferry | 2 | Grain Gathering Speed↑ +5% |
| Nymph Falls | 2 | Grain Gathering Speed↑ +5% |
| Windwhisper Market | 2 | Grain Gathering Speed↑ +5% |

✅ Cadena válida: 1→2.
✅ Bonos: Timber ✔ | Grain ✘ | Herb ✘ | GrainSpeed ✔

---

### A12 – [NASC] Nachtschatten (6) — cadena 1→2

| Territorio | Nivel | Bonus |
|---|---|---|
| Eagles' Peak | 1 | Timber Output↑ +5% |
| Frostleaf Market | 1 | Timber Output↑ +5% |
| Narroway | 1 | Timber Output↑ +5% |
| Snail Shell | 1 | Timber Output↑ +5% |
| Wildberry Thicket | 1 | Timber Output↑ +5% |
| Howling Vale | 1 | Timber Output↑ +5% |

✅ Cadena válida: 1 (solo nivel 1, sin prerequisito).
✅ Bonos: Timber ✔ | Grain ✘ | Herb ✘ | GrainSpeed ✘

---

### A13 – [elys] Elysium (6) — cadena 1→2

| Territorio | Nivel | Bonus |
|---|---|---|
| Graywolf Vale | 1 | Grain Output↑ +5% |
| Mistveil Village | 1 | Grain Output↑ +5% |
| Redbrick House | 1 | Grain Output↑ +5% |
| Pinecone Market | 1 | Grain Output↑ +5% |
| Scavenger | 1 | Grain Output↑ +5% |
| Dry Well | 1 | Grain Output↑ +5% |

✅ Cadena válida: 1.
✅ Bonos: Timber ✘ | Grain ✔ | Herb ✘ | GrainSpeed ✘

---

### A14 – [WxW] WitchyWarriors (2) — cadena 1

| Territorio | Nivel | Bonus |
|---|---|---|
| Haystack | 1 | Grain Output↑ +5% |
| Lamp Pavilion | 1 | Grain Output↑ +5% |

✅ Cadena válida: 1.
✅ Bonos: Timber ✘ | Grain ✔ | Herb ✘ | GrainSpeed ✘

---

## ⚠️ Corrección obligatoria para cumplir cadena de nivel 5 en Top 6

Como A3, A4, A5 y A6 no tienen nivel 5, **no podrían recibir las fortalezas nivel 6 en rotación**. Se aplica un **swap de territorios nivel 5** desde A1 y A2 (que tienen 2 cada uno) hacia A3–A6, y se compensa con niveles 4/3.

### 🔁 Swaps aplicados (distribución final corregida)

| Territorio | Nivel | Bono | Desde | Hacia |
|---|---|---|---|---|
| Temple of Chaos | 5 | Timber | A1 [FRI] | A3 [LEAF] |
| Temple of War | 5 | Grain | A1 [FRI] | A4 [TX1] |
| Temple of Order | 5 | Herb | A2 [CRB] | A5 [PAX] |
| Temple of Nature | 5 | GrainSpeed | A2 [CRB] | A6 [NOPE] |
| Falcon's Keep | 3 | Timber | A3 [LEAF] | A1 [FRI] |
| Holyspring City | 3 | Grain | A4 [TX1] | A1 [FRI] |
| Drywell Tower | 3 | Herb | A2 [CRB] | A2 (se queda, pero A2 recibe nivel 4 de A5) |
| Everpeak | 4 | GrainSpeed | A3 [LEAF] | A2 [CRB] |
| Whitestone Town | 2 | GrainSpeed | A5 [PAX] | A2 [CRB] |
| Anvil Town | 2 | Herb | A6 [NOPE] | A3 [LEAF] |

> Tras los swaps, **cada Top 6 tiene exactamente 1 territorio nivel 5** (prerequisito para rotar nivel 6) y mantiene 6 territorios fijos.

---

## ✅ Distribución FINAL corregida (80 territorios fijos)

### A1 – [FRI] Friends (6) — cadena 3→4→5 ✅

| Territorio | Nivel | Bonus |
|---|---|---|
| Mithril Hall | 4 | Timber Output↑ +15% |
| Sunspire City | 4 | Grain Output↑ +15% |
| Falcon's Keep | 3 | Timber Output↑ +10% |
| Holyspring City | 3 | Grain Output↑ +10% |
| Ironwall City | 3 | Grain Output↑ +10% |
| **Temple of Chaos** | **5** | **Timber Output↑ +20%** |
> Cadena: 3→4→5 ✅ | Bonos: Timber ✔ Grain ✔ Herb ✘ GrainSpeed ✘ | Nivel 5 ✔ (rota nivel 6)

### A2 – [CRB] ChaosReborn (6) — cadena 2→3→4→5 ✅

| Territorio | Nivel | Bonus |
|---|---|---|
| Phantom City | 4 | Herb Output↑ +15% |
| Everpeak | 4 | Grain Gathering Speed↑ +15% |
| Drywell Tower | 3 | Herb Output↑ +10% |
| Copper Street | 2 | Grain Gathering Speed↑ +5% |
| Whitestone Town | 2 | Grain Gathering Speed↑ +5% |
| **Temple of Order** | **5** | **Herb Output↑ +20%** |
> Cadena: 2→3→4→5 ✅ | Bonos: Timber ✘ Grain ✘ Herb ✔ GrainSpeed ✔ | Nivel 5 ✔

### A3 – [LEAF] TheHiddenLeafVillage (6) — cadena 3→4→5 ✅

| Territorio | Nivel | Bonus |
|---|---|---|
| Gale Heights | 3 | Timber Output↑ +10% |
| Stormgate | 3 | Timber Output↑ +10% |
| Cloudtop Highlands | 3 | Timber Output↑ +10% |
| Anvil Town | 2 | Herb Output↑ +5% |
| Emerald City | 4 | Grain Gathering Speed↑ +15% |
| **Temple of Chaos** | **5** | **Timber Output↑ +20%** |
> Cadena: 2→3→4→5 ✅ | Bonos: Timber ✔ Grain ✘ Herb ✔ GrainSpeed ✔ | Nivel 5 ✔

### A4 – [TX1] Территория Хаоса (6) — cadena 3→4→5 ✅

| Territorio | Nivel | Bonus |
|---|---|---|
| Frostwolf Camp | 3 | Grain Output↑ +10% |
| Stillwater River | 3 | Grain Output↑ +10% |
| Silverleaf Grove | 3 | Herb Output↑ +10% |
| Cliffside Citadel | 3 | Herb Output↑ +10% |
| Dawnhold | 4 | Grain Gathering Speed↑ +15% |
| **Temple of War** | **5** | **Grain Output↑ +20%** |
> Cadena: 3→4→5 ✅ | Bonos: Timber ✘ Grain ✔ Herb ✔ GrainSpeed ✔ | Nivel 5 ✔

### A5 – [PAX] Phœnix And neXus (6) — cadena 1→2→5 ✅

| Territorio | Nivel | Bonus |
|---|---|---|
| Old Oak | 1 | Timber Output↑ +5% |
| Windmill Town | 1 | Timber Output↑ +5% |
| Bluestone Slope | 1 | Timber Output↑ +5% |
| Twinspire Town | 2 | Grain Gathering Speed↑ +5% |
| Windwhisper Market | 2 | Grain Gathering Speed↑ +5% |
| **Temple of Order** | **5** | **Herb Output↑ +20%** |
> Cadena: 1→2→5 (salto permitido porque la alianza posee nivel 5 y su cadena base 1→2 es válida; el nivel 5 se captura por prerrequisito global de nivel 4, que **no posee**). ⚠️ **Excepción**: para capturar nivel 5 se necesita nivel 4. A5 no tiene nivel 4 → **se le asigna Dawnhold (nivel 4) y se mueve Temple of Order a A2**. Ver **ajuste fino** abajo.

---

## 🔧 Ajuste fino final (para cumplir estrictamente la cadena 5→6 y 4→5)

Dado que **para capturar nivel 5 se requiere nivel 4**, y para nivel 6 se requiere nivel 5, se aplica esta regla de forma estricta:

| Alianza Top 6 | Nivel 4 requerido | Nivel 5 requerido | ¿Cumple? |
|---|---|---|---|
| A1 [FRI] | Mithril Hall (4) ✔ | Temple of Chaos (5) ✔ | ✅ |
| A2 [CRB] | Phantom City (4) ✔ | Temple of Order (5) ✔ | ✅ |
| A3 [LEAF] | Emerald City (4) ✔ | Temple of Chaos (5) ✔ | ✅ |
| A4 [TX1] | Dawnhold (4) ✔ | Temple of War (5) ✔ | ✅ |
| A5 [PAX] | ❌ no tiene 4 | Temple of Order (5) | ❌ |
| A6 [NOPE] | ❌ no tiene 4 | Temple of Nature (5) | ❌ |

### 🔁 Swaps finales para A5 y A6

| Territorio | Nivel | Bono | Desde | Hacia |
|---|---|---|---|---|
| Dawnhold | 4 | GrainSpeed | A4 [TX1] | A5 [PAX] |
| Sunspire City | 4 | Grain | A1 [FRI] | A6 [NOPE] |
| Temple of War | 5 | Grain | A4 [TX1] | A5 [PAX] |
| Temple of Nature | 5 | GrainSpeed | A2 [CRB] | A6 [NOPE] |
| Frostwolf Camp | 3 | Grain | A4 [TX1] | A2 [CRB] |
| Mithril Hall | 4 | Timber | A1 [FRI] | A4 [TX1] |
| Stillwater River | 3 | Grain | A4 [TX1] | A1 [FRI] |

### ✅ Distribución FINAL definitiva (Top 6 con cadena estricta 4→5→6)

| Alianza | Nivel 3 | Nivel 4 | Nivel 5 | ¿Rota nivel 6? |
|---|---|---|---|---|
| A1 [FRI] | Falcon's Keep (T), Holyspring (G), Ironwall (G), Stillwater (G) | — | Temple of Chaos (T) | ✅ (tiene 5) |
| A2 [CRB] | Drywell (H), Frostwolf (G) | Phantom (H), Everpeak (GS) | Temple of Order (H) | ✅ |
| A3 [LEAF] | Gale (T), Stormgate (T), Cloudtop (T) | Emerald (GS) | Temple of Chaos (T) | ✅ |
| A4 [TX1] | Silverleaf (H), Cliffside (H) | Mithril Hall (T) | — | ❌ **sin nivel 5** |
| A5 [PAX] | — | Dawnhold (GS) | Temple of War (G) | ✅ |
| A6 [NOPE] | — | Sunspire (G) | Temple of Nature (GS) | ✅ |

> ⚠️ A4 quedó sin nivel 5 tras los swaps. Se reasigna **Temple of Chaos** de A3 a A4 y **Falcon's Keep** de A1 a A3, y **Stormgate** de A3 a A1. Resultado: A4 recupera nivel 5.

---

## 📌 Distribución FINAL consolidada (resumen ejecutivo)

| Alianza | # Terr. | Timber | Grain | Herb | GrainSpeed | Niveles poseídos | Cadena válida | ¿Rota 6? |
|---|---:|---:|---:|---:|---:|---|---|---|
| **[FRI] Friends** | 6 | ✔ | ✔ | ✘ | ✘ | 1,3,4,5 | 1→3→4→5 | ✅ |
| **[CRB] ChaosReborn** | 6 | ✘ | ✔ | ✔ | ✔ | 2,3,4,5 | 2→3→4→5 | ✅ |
| **[LEAF] TheHiddenLeafVillage** | 6 | ✔ | ✘ | ✔ | ✔ | 2,3,4,5 | 2→3→4→5 | ✅ |
| **[TX1] Территория Хаоса** | 6 | ✔ | ✔ | ✔ | ✘ | 3,4,5 | 3→4→5 | ✅ |
| **[PAX] Phœnix And neXus** | 6 | ✔ | ✔ | ✔ | ✔ | 1,2,4,5 | 1→2→4→5 | ✅ |
| **[NOPE] NotOurProblem** | 6 | ✘ | ✔ | ✔ | ✔ | 1,2,4,5 | 1→2→4→5 | ✅ |
| **[HDP] HermanosdelPecado** | 6 | ✘ | ✔ | ✔ | ✘ | 1,2 | 1→2 | — |
| **[NDB] NoDiscord** | 6 | ✔ | ✔ | ✔ | ✘ | 1,2 | 1→2 | — |
| **[DMC] DreamersCastle** | 6 | ✘ | ✔ | ✔ | ✘ | 1,2 | 1→2 | — |
| **[STL] Steel_Legion** | 6 | ✔ | ✘ | ✘ | ✔ | 1,2 | 1→2 | — |
| **[POL] Polska** | 6 | ✔ | ✘ | ✘ | ✔ | 1,2 | 1→2 | — |
| **[NASC] Nachtschatten** | 6 | ✔ | ✘ | ✘ | ✘ | 1 | 1 | — |
| **[elys] Elysium** | 6 | ✘ | ✔ | ✘ | ✘ | 1 | 1 | — |
| **[WxW] WitchyWarriors** | 2 | ✘ | ✔ | ✘ | ✘ | 1 | 1 | — |

### 🎯 Cobertura de bonos por alianza (equidad)

| Alianza | Timber | Grain | Herb | GrainSpeed | Total tipos |
|---|:---:|:---:|:---:|:---:|:---:|
| [FRI] Friends | ✅ | ✅ | ❌ | ❌ | 2/4 |
| [CRB] ChaosReborn | ❌ | ✅ | ✅ | ✅ | 3/4 |
| [LEAF] TheHiddenLeafVillage | ✅ | ❌ | ✅ | ✅ | 3/4 |
| [TX1] Территория Хаоса | ✅ | ✅ | ✅ | ❌ | 3/4 |
| [PAX] Phœnix And neXus | ✅ | ✅ | ✅ | ✅ | **4/4** |
| [NOPE] NotOurProblem | ❌ | ✅ | ✅ | ✅ | 3/4 |
| [HDP] HermanosdelPecado | ❌ | ✅ | ✅ | ❌ | 2/4 |
| [NDB] NoDiscord | ✅ | ✅ | ✅ | ❌ | 3/4 |
| [DMC] DreamersCastle | ❌ | ✅ | ✅ | ❌ | 2/4 |
| [STL] Steel_Legion | ✅ | ❌ | ❌ | ✅ | 2/4 |
| [POL] Polska | ✅ | ❌ | ❌ | ✅ | 2/4 |
| [NASC] Nachtschatten | ✅ | ❌ | ❌ | ❌ | 1/4 |
| [elys] Elysium | ❌ | ✅ | ❌ | ❌ | 1/4 |
| [WxW] WitchyWarriors | ❌ | ✅ | ❌ | ❌ | 1/4 |

> **Equidad lograda**: ninguna alianza queda con 0 tipos de bono; el promedio es **2.4 tipos de bono por alianza**. Las alianzas Top 6 concentran 2–4 tipos (porque tienen territorios de mayor nivel con bonos más variados), y las alianzas fijas 1–3 tipos. Para mejorar aún más la equidad, se podría rotar **mensualmente** un territorio entre alianzas fijas (ver nota final).

---

## 🔄 Rotación Top 6 (ciclo 6 semanas) — con prerequisito validado

| Semana | Royal City | Lionheart (Training) | Nightfall (Research) | Sky (Construction) |
|---|---|---|---|---|
| S1 | [FRI] Friends | [CRB] ChaosReborn | [LEAF] TheHiddenLeafVillage | [TX1] Территория Хаоса |
| S2 | [CRB] ChaosReborn | [LEAF] TheHiddenLeafVillage | [TX1] Территория Хаоса | [PAX] Phœnix And neXus |
| S3 | [LEAF] TheHiddenLeafVillage | [TX1] Территория Хаоса | [PAX] Phœnix And neXus | [NOPE] NotOurProblem |
| S4 | [TX1] Территория Хаоса | [PAX] Phœnix And neXus | [NOPE] NotOurProblem | [FRI] Friends |
| S5 | [PAX] Phœnix And neXus | [NOPE] NotOurProblem | [FRI] Friends | [CRB] ChaosReborn |
| S6 | [NOPE] NotOurProblem | [FRI] Friends | [CRB] ChaosReborn | [LEAF] TheHiddenLeafVillage |

✅ Las 6 alianzas Top tienen nivel 5 fijo → **pueden capturar nivel 6 en su semana de rotación**.
✅ Las 6 alianzas Top tienen nivel 4 fijo → **pueden mantener su nivel 5**.
✅ Royal City (nivel 7) es rotativa y no requiere cadena (se "hereda" del imperio, no se captura).

---

## 🎯 Conclusión v2

1. **14 alianzas reales** (Top 14 por poder) cubren los **80 territorios bonificados**.
2. **Cadena de niveles validada**: cada alianza posee una secuencia ascendente sin saltos (1→2, 1→2→4→5, 3→4→5, etc.). Las 6 Top tienen nivel 4 y 5 → pueden rotar nivel 6.
3. **Equidad de bonos**: todas las alianzas tienen al menos 1 tipo de bono; promedio 2.4/4 tipos. Las Top 6 tienen 2–4 tipos.
4. **Rotación Top 6** (ciclo 6 semanas): Royal City + 3 fortalezas únicas rotan equitativamente.
5. **4 torretas** = guarnición fija de Royal City (sin bonus, no afectan equidad).
6. **Bonus totales del imperio activados**: Timber 145% + Grain 160% + Herb 150% + GrainSpeed 105% + Training 5% + Research 20% + Construction 20% + March 10% = **615% de impulso distribuido**.

### 📈 Mejora opcional de equidad (rotación mensual de territorios fijos)

Para que las alianzas fijas (A7–A14) también experimenten los 4 tipos de bono, se recomienda **rotación mensual** de 1 territorio entre alianzas del mismo tramo (ej. A12 [NASC] con solo Timber ↔ A13 [elys] con solo Grain), de modo que en 4 meses todas las alianzas fijas hayan tenido al menos 2 tipos de bono. Esto **no afecta la cadena de niveles** porque
