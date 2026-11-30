package app.toque.web

import app.toque.core.recipes.Recipe
import app.toque.web.RecipeJson.norm

/** Classement thème › cuisine › plat : portage de classify() de tools/web-dev/autonomie.js. */
object RecipeClass {
    data class Result(val theme: String, val cuisine: String, val plat: String)

    private fun re(s: String) = Regex(s)

    private val SWEET = re("""\b(gateau|dessert|creme (anglaise|patissiere|brulee|dessert)|mousse au chocolat|cookie|biscuit|brownie|muffin|cake|tarte (aux|au) (pomme|poire|fraise|citron|chocolat)|confiture|compote|sorbet|glace|caramel|chocolat|pancake|crepe|gaufre|brioche|sucre glace|smoothie|milkshake|flan|tiramisu|panna cotta|macaron|madeleine|financier|riz au lait|pate a tartiner|cheesecake|clafoutis|crumble|meringue|chantilly|praline|nougat|fondant|beignet|cake|cookies?|biscuits?|brownies?|muffins?|jam|compote|sorbet|ice cream|caramel|chocolate|pancakes?|crepes?|waffles?|icing sugar|custard|mousse|meringue|whipped cream|fudge|toffee|doughnut|donut|crumble|cheesecake|pudding|scones?|flapjacks?|shortbread|truffles?|sweets?|dessert)""")
    private val CUISINES = listOf(
        "Arabe" to re("""\b(tajine|couscous|chorba|harira|chakchouka|shakshuka|merguez|ras el hanout|zaatar|houmous|hummus|falafels?|taboule|baba ganoush|kefta|pastilla|bastilla|msemen|harissa|mechoui|loubia|briouates?|briouat|rfissa|seffa|chebakia|makroud|mhencha|zaalouk|batbout|harcha|baghrir|mechouia|lablabi|bsissa|tchektchouka|maakouda|bourek|libanais\w*|marocain\w*|tunisien\w*|algerien\w*|oriental\w*|moroccan|tunisian|algerian|middle eastern)\b"""),
        "Oriental" to re("""\b(mhalbi|baklava|makrout|corne de gazelle|kalb el louz|basboussa|griwech|loukoum)\b"""),
        "Grec" to re("""\b(tzatziki|moussaka|souvlaki|gyros|pita|tarama|spanakopita|tsatsiki|dolmades|horiatiki|keftedes|avgolemono|loukoumades|pastitsio|grec\w*|greek)\b"""),
        "Chinois" to re("""\b(cantonais|aigre[- ]doux|wok|dim sum|bao|chow mein|pekin\w*|sichuan|szechuan|cinq[- ]epices|riz frit|canard laque|hoisin|chinois\w*|won ?tons?|chop suey|dumplings|chinese|sweet and sour|stir[- ]fry|five[- ]spice|fried rice)\b"""),
        "Vietnamien" to re("""\b(pho|bo bun|banh|nems?|porc au caramel|rouleaux de printemps|vietnamien\w*|vietnamese|spring rolls?)\b"""),
        "Thaï" to re("""\b(thai\w*|curry (vert|rouge|jaune)|tom (yam|kha)|pad thai|satay|citronnelle|massaman|panang|som tam|(green|red|yellow) curry|lemongrass)\b"""),
        "Japonais" to re("""\b(sushi|maki|ramen|miso|teriyaki|tempura|gyoza|yakitori|udon|matcha|wasabi|onigiri|japonais\w*|mochis?|yakisoba|okonomiyaki|katsu|donburi|tonkatsu|dorayaki|japon\w*|japanese)\b"""),
        "Indien" to re("""\b(dahl|dal|tikka|masala|biryani|naan|tandoori|korma|chutney|samoussas?|samosas?|butter chicken|garam|paneer|lassi|raita|indien\w*|chana|aloo|pakoras?|bhajis?|vindaloo|madras|chapatis?|kheer|kulfi|indian|curry)\b"""),
        "Italien" to re("""\b(risotto|pesto|bolognaise|lasagnes?|pizzas?|tiramisu|panna cotta|carbonara|gnocchis?|polenta|minestrone|focaccia|ciabatta|parmigiana|osso buco|arrabbiata|cannellonis?|raviolis?|tagliatelles?|spaghettis?|pennes?|italien\w*|arancinis?|bruschettas?|rigatonis?|fettuccines?|linguines?|orecchiette|farfalles?|tortellinis?|crostinis?|cantucci|amaretti|semifreddo|saltimbocca|vitello|caponata|piccata|calzone|stracciatella|zabaglione|biscotti|ossobuco|antipasti|risi (e )?bisi|puttanesca|amatriciana|burrata|panettone|pandoro|grissinis?|caprese|frittata|limoncello|toscan\w*|sicilien\w*|napolitain\w*|milanais\w*|bolzano|gorgonzola|italian|tuscan|sicilian|neapolitan|milanese|pasta)\b"""),
        "Espagnol" to re("""\b(gaspacho|gazpacho|paella|tortilla espagnole|churros|patatas|salmorejo|crema catalana|espagnol\w*|tapas|albondigas|pimientos|padron|membrillo|turron|sangria|pisto|fabada|catalan\w*|andalou\w*|spanish|catalan)\b"""),
        "Mexicain" to re("""\b(chili|tacos?|burritos?|guacamole|fajitas?|quesadillas?|enchiladas?|nachos|tex[- ]mex|mexicain\w*|pozole|elote|tostadas|chilaquiles|horchata|mexican)\b"""),
        "Allemand" to re("""\b(spaetzle|spatzle|bretzels?|strudel|schnitzel|bratwurst|stollen|kasekuchen|allemand\w*|streusel|kassler|kn\w?odel\w*|spaetzles|spatzles?|bratkartoffeln|sauerbraten|currywurst|leberkase|apfelstrudel|lebkuchen|zwiebelkuchen|berliner|pumpernickel|foret[- ]noire|kaiserschmarrn|sachertorte|linzer|bienenstich|franzbrotchen|quark|german|black forest)\b"""),
        "Africain" to re("""\b(mafe|yassa|thieboudienne|poulet dg|ndole|attieke|alloco|bissap|africain\w*|moambe|thiakry|senegalais\w*|ivoirien\w*|camerounais\w*|african|senegalese|nigerian|jollof)\b"""),
        "Libanais" to re("""\b(fattouche|fatayer|manakish|man.ouche|kebbe|kibbeh|labneh|moutabal|mouhammara|shawarma|chawarma|lebanese)\b"""),
        "Turc" to re("""\b(pide|lahmacun|borek|kofte|kebab|doner|simit|imam bayildi|menemen|ayran|turc\w*|turque|turkish)\b"""),
        "Portugais" to re("""\b(pasteis|pastel de nata|nata|bacalhau|caldo verde|bifana|piri[- ]piri|francesinha|portugais\w*|portuguese)\b"""),
        "Brésilien" to re("""\b(moqueca|feijoada|brigadeiros?|pao de queijo|acai|coxinhas?|bresilien\w*|brazilian)\b"""),
        "Britannique" to re("""\b(scones?|shortbread|trifle|fish and chips|shepherd.?s pie|cottage pie|banoffee|lemon curd|crumpets|irish|anglais|ecossais\w*|irlandais\w*|christmas pudding|mince pie|sticky toffee|bread pudding|british|english|scottish|welsh|yorkshire|toad in the hole|bangers|cornish|ploughman|bakewell|eton mess|victoria sponge|sunday roast|bubble and squeak)\b"""),
        "Suisse" to re("""\b(rostis?|zurichoise|zurich\w*|bircher\w*|swiss)\b"""),
        "Néerlandais" to re("""\b(stamppot|poffertjes|hutspot|bitterballen|stroopwafels?|neerlandais\w*|dutch)\b"""),
        "Belge" to re("""\b(waterzooi|carbonade|chicons|belges?|belgian)\b"""),
        "Polonais" to re("""\b(pierogis?|ruskie|bigos|zurek|golabki|kielbasa|paczki|sernik|polonais\w*|polish)\b"""),
        "Hongrois" to re("""\b(goulash|goulasch|gulasch|gulyas|paprikash|langos|lecso|hongrois\w*|hungarian)\b"""),
        "Russe" to re("""\b(borscht|bortsch|pelmenis?|stroganoff|syrniki|koulibiac|russe|russian)\b"""),
        "Scandinave" to re("""\b(smorrebrod|gravlax|kanelbullar|kottbullar|danish|suedois\w*|danois\w*|norvegien\w*|finlandais\w*|scandinave\w*|swedish|danish|norwegian|finnish|scandinavian)\b"""),
        "Indonésien" to re("""\b(gado[- ]gado|nasi goreng|mie goreng|rendang|sambal|bami|indonesien\w*|balinais\w*|indonesian|balinese)\b"""),
        "Coréen" to re("""\b(kimchi|bibimbap|bulgogi|tteok\w*|gochujang|coreen\w*|korean)\b"""),
        "Antillais" to re("""\b(colombo|accras|blaff|creole\w*|antillais\w*|planteur|ti[- ]punch|caribbean|jamaican|jerk)\b"""),
        "Américain" to re("""\b(burgers?|pancakes?|cookies?|brownies?|cheesecake|muffins?|bagels?|coleslaw|barbecue|bbq|milkshakes?|hot[- ]dogs?|mac and cheese|carrot cake|americain\w*|cupcakes?|donuts?|jambalaya|gumbo|cornbread|pulled pork|cobbler|key lime|club sandwich|cesar|caesar|banana bread|pecan|whoopie|chicken wings|spare ?ribs|new york|cajun|american)\b"""),
        "Asiatique" to re("""\b(asiatique|teriyaki|the vert|nouilles (asiatiques|chinoises|de riz|soba|udon)|asian|noodles)\b"""),
    )
    private val STRONG_INGREDIENTS = listOf(
        "Arabe" to re("""\b(ras el hanout|harissa|citron confit|zaatar|tahini|merguez|semoule de couscous|preserved lemons?)\b"""),
        "Indien" to re("""\b(garam masala|tandoori|paneer|ghee)\b"""),
        "Thaï" to re("""\b(citronnelle|pate de curry (vert|rouge|jaune)|galanga|kaffir|lemongrass|(green|red|yellow) curry paste|fish sauce)\b"""),
        "Japonais" to re("""\b(miso|mirin|wasabi|nori)\b"""),
        "Chinois" to re("""\b(sauce hoisin|sauce d'huitre|cinq[- ]epices|hoisin sauce|oyster sauce|five[- ]spice)\b"""),
        "Mexicain" to re("""\b(jalapenos?|tortillas? de mais|corn tortillas?)\b"""),
    )
    private val PLAT_RULES = listOf(
        "Soupes" to re("""\b(soupe|veloute|potage|bouillon|chorba|harira|gaspacho|minestrone|pho|tom (yam|kha)|soup|broth|chowder|bisque)\b"""),
        "Sauces et bases" to re("""\b(sauce|bechamel|mayonnaise|pesto|vinaigrette|pate (brisee|feuilletee|sablee|a pizza)|fond de|coulis|ketchup|sauce|gravy|dressing|mayonnaise|pastry|pizza dough|coulis|ketchup|chutney|pesto|stock)\b"""),
        "Entrées" to re("""\b(entree|salade|taboule|verrine|terrine|tartare|carpaccio|starter|salad|terrine|tartare|carpaccio)\b"""),
        "Apéritif" to re("""\b(houmous|hummus|tapenade|dip|guacamole|aperitif|tartinade|dip|tapenade|nibbles|canapes?|appetiser|appetizer)\b"""),
        "Accompagnements" to re("""\b(puree|riz|semoule|gratin|legumes|frites|polenta|boulgour|quinoa|mash|mashed|rice|couscous|side|vegetables|chips|polenta|bulgur|quinoa)\b"""),
        "Pains" to re("""\b(pain|baguette|focaccia|naan|brioche|petits pains|bagel|bread|loaf|rolls|baguette|focaccia|naan|brioche|bagels?|buns?|flatbreads?)\b"""),
        "Boissons" to re("""\b(smoothie|jus|milkshake|limonade|cocktail|the glace|lassi|boisson|smoothie|juice|milkshake|lemonade|cocktail|iced tea|lassi|drink|hot chocolate)\b"""),
        "Gâteaux" to re("""\b(gateau|cake|cheesecake|fondant|brownie|muffin|quatre[- ]quarts|bundt|cake|cheesecake|brownie|muffin|sponge|traybake|gateau)\b"""),
        "Biscuits" to re("""\b(cookie|biscuit|sable|macaron|madeleine|financier|tuile|cookie|biscuit|shortbread|macaron|madeleine|flapjack)\b"""),
        "Petit-déjeuner" to re("""\b(pancake|crepe|gaufre|porridge|granola|petit[- ]dejeuner|pancakes?|crepes?|waffles?|porridge|granola|breakfast|overnight oats)\b"""),
        "Confiseries" to re("""\b(confiture|pate a tartiner|caramel|nougat|praline|truffe|jam|spread|caramel|fudge|nougat|praline|truffles?|sweets|marmalade|curd)\b"""),
        "Bébé" to re("""\b(bebe|petit pot|baby|purees?)\b"""),
    )
    private val SALTY_TITLE = re("""\b(poulet|boeuf|veau|porc|agneau|canard|dinde|jambon|lardons?|lard|saucisses?|chorizo|saumon|thon|cabillaud|poisson|crevettes?|gambas|moules|fromage(?! blanc)|chevre|feta|roquefort|parmesan|mozzarella|legumes?|soupe|veloute|potage|gratin|quiche|pizza|sauce|oignons?|epinards|champignons?|courgettes?|tomates?|salade|tapenade|flambee|brocolis?|poireaux?|pommes de terre|asperges|aubergines?|poivrons?|herbes|ail|oeufs?|duchesse|saucisson|farcis?|schupfnudeln|pide|graines|cereales|chicken|beef|veal|pork|lamb|duck|turkey|ham|bacon|sausages?|chorizo|salmon|tuna|cod|fish|prawns?|shrimps?|mussels|cheese|feta|parmesan|mozzarella|vegetables?|soup|gratin|quiche|pizza|sauce|onions?|spinach|mushrooms?|courgettes?|zucchini|tomato(es)?|salad|broccoli|leeks?|potato(es)?|asparagus|aubergines?|eggplants?|peppers?|herbs|garlic|eggs?|stuffed|risotto|pasta|curry|stew)\b""")
    private val SALTY_ING = re("""\b(oignons?|ail|echalotes?|poivre|bouillon|lardons?|jambon|parmesan|gruyere|emmental|moutarde|viande|poulet|boeuf|porc|saumon|thon|sel de celeri|herbes de provence|persil|ciboulette|basilic|thym|onions?|garlic|shallots?|pepper|stock|broth|bacon|ham|parmesan|cheddar|mustard|meat|chicken|beef|pork|salmon|tuna|parsley|chives|basil|thyme|salt)\b""")
    private val SWEET_ING = re("""\b(sucre|sucre glace|sucre vanille|sucre roux|cassonade|chocolat|miel|confiture|vanille|cannelle|sirop|caramel|fraises?|framboises?|pommes?|poires?|bananes?|mangues?|abricots?|cerises?|myrtilles?|citron|amandes en poudre|creme fouettee|mascarpone|lait concentre|sugar|icing sugar|caster sugar|brown sugar|chocolate|honey|jam|vanilla|cinnamon|syrup|strawberr(y|ies)|raspberr(y|ies)|apples?|pears?|bananas?|mangoes|mango|apricots?|cherr(y|ies)|blueberr(y|ies)|lemon|ground almonds|whipped cream|condensed milk)\b""")
    private val DRINK = re("""\b(boissons?|smoothie|jus|milkshake|drinks?|juice|smoothies?|milkshakes?)\b""")
    private val MEAT = re("""\b(poulet|boeuf|veau|porc|agneau|canard|dinde|jambon|lardons?|saucisses?|saucisson|chorizo|saumon|thon|cabillaud|poisson|crevettes?|gambas|magret|chicken|beef|veal|pork|lamb|duck|turkey|ham|bacon|sausages?|chorizo|salmon|tuna|cod|fish|prawns?|shrimps?|mince|steak)\b""")
    private val BREAD = re("""\b(pains?|baguettes?|miche|fougasse|bread|loaf|loaves|rolls?|baguettes?)\b""")
    private val SWEET_BREAD = re("""(chocolat|epice|perdu|raisin|miel|pomme(?! de terre)|myrtille|fruit|brioche|lait|sucre|cannelle|pudding|coing|banane|chocolate|spice|raisin|honey|apple|blueberr|fruit|milk|sugar|cinnamon|banana|sweet)""")
    private val SALTY_BAKE = re("""\b(tarte|cake|muffin|quiche|gateau|crumble|gaufre|crepe|beignet|tart|pie|cake|muffin|quiche|crumble|waffle|pancake|fritter)""")

    private fun sweetOrSalty(r: Recipe): String {
        val t = norm(r.title)
        val ingr = norm(r.allIngredients.joinToString(" ; ") { it.name })
        var sweet = (if (SWEET.containsMatchIn(t)) 4 else 0) + minOf(4, SWEET_ING.findAll(ingr).count())
        val salty = (if (SALTY_TITLE.containsMatchIn(t)) 4 else 0) + minOf(4, SALTY_ING.findAll(ingr).count())
        if (DRINK.containsMatchIn(t)) sweet += 2
        if (MEAT.containsMatchIn(t)) return "Salé"
        // pain ordinaire : salé, sauf pain sucré (brioche, chocolat, épices, fruits…)
        if (BREAD.containsMatchIn(t) && !SWEET_BREAD.containsMatchIn(t)) return "Salé"
        return if (sweet > salty) "Sucré" else "Salé"
    }

    fun classify(r: Recipe): Result {
        fun tag(k: String) = r.tags.firstOrNull { it.startsWith("$k:") }?.substring(k.length + 1)
        val hay = norm(r.title + " " + r.category + " " + r.tags.joinToString(" "))
        val theme = tag("theme") ?: sweetOrSalty(r)
        var cuisine = tag("cuisine")
        if (cuisine == null) {
            val ingr = norm(r.allIngredients.joinToString(" ") { it.name })
            val titleN = norm(r.title)
            val hit = CUISINES.firstOrNull { it.second.containsMatchIn(titleN) } ?: STRONG_INGREDIENTS.firstOrNull { it.second.containsMatchIn(ingr) }
            cuisine = hit?.first ?: "Français"
            if (theme == "Sucré" && cuisine == "Arabe") cuisine = "Oriental"
        }
        var plat = tag("plat")
        if (plat == null) {
            plat = PLAT_RULES.firstOrNull { it.second.containsMatchIn(hay) }?.first ?: if (theme == "Sucré") "Desserts" else "Plats"
            // catégories sucrées sur une recette salée (cake au jambon, tarte aux poireaux…)
            if (theme == "Salé" && plat in setOf("Gâteaux", "Biscuits", "Confiseries", "Desserts", "Petit-déjeuner"))
                plat = if (SALTY_BAKE.containsMatchIn(norm(r.title))) "Tartes et cakes salés" else "Plats"
            if (theme == "Sucré" && plat in setOf("Plats", "Accompagnements", "Soupes", "Sauces et bases", "Entrées", "Apéritif")) plat = "Desserts"
        }
        return Result(theme, cuisine, plat)
    }
}
