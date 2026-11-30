package app.toque.recipes

import app.toque.core.cook.Norm
import app.toque.core.recipes.Recipe
import app.toque.core.recipes.SearchIndex
import app.toque.core.recipes.StepMachine
import app.toque.core.recipes.StepProgram
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale

/** Batch cooking : portage de batch.js (choix, ordre qui salit le moins le bol, consigne entre deux recettes, conservation). */
object Batch {
    class Keep(val fridge: Int, val freezer: Int, val note: String) {
        fun text(): String = (if (fridge > 0) "fridge up to " + until(fridge) else "not for the fridge") + if (freezer > 0) " · freezer $freezer months" else " · don't freeze"
    }

    class Profile(
        val sweet: Boolean, val hot: Boolean, val dry: Boolean, val fish: Boolean, val meat: Boolean, val odor: Boolean, val coldStart: Boolean,
        val robotMin: Int, val offMin: Int, val stops: Int, val keep: Keep,
    ) {
        /** Ce qui salit le moins d'abord, l'odorant et le poisson en dernier. */
        val group: Int get() = if (dry && !hot && !odor && !meat) 0 else if (sweet) 1 else if (!odor && !meat) 2 else if (!fish) 3 else 4
    }

    /** Que faire du bol avant cette recette : 0 essuyer, 1 rincer, 2 laver. */
    class Wash(val level: Int, val text: String)

    class Item(val recipe: Recipe, val profile: Profile) {
        var before: Wash? = null
    }

    class Plan(val items: List<Item>, val robotMin: Int, val washes: Int)

    private fun heats(m: StepMachine?) = m != null && (m.tempC > 0 || m.program == StepProgram.TOAST || m.program == StepProgram.STEAM)

    fun profile(r: Recipe, theme: String, plat: String, stops: Int): Profile {
        val t = Norm.of(r.allIngredients.joinToString(" ") { it.name } + " " + r.title)
        val tt = Norm.of(r.title)
        val machines = r.steps.mapNotNull { it.machine }
        val sec = machines.sumOf { it.seconds }
        val first = machines.firstOrNull()
        val hot = machines.any { heats(it) }
        val dry = !hot && !LIQUID.containsMatchIn(t) && (DRY_ONLY.containsMatchIn(tt) || machines.all { it.seconds <= 60 })
        val fish = FISH.containsMatchIn(t)
        val robotMin = maxOf(1, Math.round(sec / 60.0).toInt())
        return Profile(theme == "Sucré", hot, dry, fish, MEAT.containsMatchIn(t), ODOR.containsMatchIn(t) || fish,
            first != null && !heats(first) && first.speed >= 4, robotMin, maxOf(0, r.totalMinutes - robotMin - r.prepMinutes), stops,
            keep(plat, tt, t, theme == "Sucré", fish))
    }

    /** Plat refroidi en moins de 2 h, en boîte fermée, réfrigérateur à 4 °C (jours au frais, mois au congélateur). */
    private fun keep(plat: String, tt: String, t: String, sweet: Boolean, fish: Boolean): Keep = when {
        fish -> Keep(2, 2, "fish: 2 days maximum in the fridge")
        RICE.containsMatchIn(tt) || (RICE.containsMatchIn(t) && plat == "Plats") -> Keep(1, 1, "rice: cool within 1 hour, eat the next day")
        CREAM.containsMatchIn(tt) -> Keep(2, 0, "made with eggs or cream: doesn't freeze")
        DOUGH.containsMatchIn(tt) -> Keep(2, 2, "dough wrapped tightly in cling film")
        plat == "Sauces et bases" -> Keep(4, 3, "in a sealed jar, or in portions in the freezer")
        plat == "Soupes" -> Keep(3, 3, "freezes very well in portions")
        plat == "Pains" -> Keep(0, 2, "2 days at room temperature, otherwise freeze in slices")
        sweet -> Keep(3, 2, "")
        else -> Keep(3, 3, "")
    }

    fun order(list: List<Item>): List<Item> = list.sortedWith(compareBy<Item> { it.profile.group }.thenByDescending { it.profile.offMin }.thenBy { Norm.of(it.recipe.title) })

    fun between(a: Profile, b: Profile, next: String): Wash = when {
        (a.fish && !b.fish) || (a.odor && !b.odor) || (a.meat && b.sweet) ->
            Wash(2, "Wash the bowl, blade and lid in hot soapy water, or the taste will carry into “$next”.")
        a.hot && b.coldStart -> Wash(1, "Rinse the bowl with cold water: it must be cold to chop without heating.")
        a.dry && !a.hot -> Wash(0, "A quick wipe of the bowl with kitchen paper is enough.")
        a.sweet && !b.sweet -> Wash(1, "Rinse the bowl and blade with hot water.")
        else -> Wash(1, "Give the bowl a quick rinse with hot water.")
    }

    fun plan(list: List<Item>): Plan {
        val items = order(list)
        for ((i, it) in items.withIndex()) it.before = if (i == 0) null else between(items[i - 1].profile, it.profile, it.recipe.title)
        return Plan(items, items.sumOf { it.profile.robotMin + it.profile.stops } + maxOf(0, items.size - 1) * 4, items.count { it.before?.level == 2 })
    }

    fun until(days: Int): String {
        val d = Calendar.getInstance().apply { add(Calendar.DAY_OF_YEAR, days) }
        return SimpleDateFormat("EEE d", Locale.FRANCE).format(d.time)
    }

    /** Se garde, pas trop longue, pas trop d'arrêts. */
    fun suitable(e: SearchIndex.Entry): Boolean = e.plat in KEEP_PLATS && !NOT_AHEAD.containsMatchIn(Norm.of(e.title)) && e.totalMinutes in 10..150 && e.stops <= 5 &&
        !CLEAN.containsMatchIn(Norm.of(e.title))

    /** Une soupe, deux plats, une base, un dessert. */
    fun suggest(list: List<SearchIndex.Entry>): List<String> {
        val pool = list.filter { suitable(it) }.shuffled()
        val out = ArrayList<String>()
        val wanted: List<(SearchIndex.Entry) -> Boolean> = listOf({ it.plat == "Soupes" }, { it.plat == "Plats" }, { it.plat == "Plats" }, { it.plat == "Sauces et bases" }, { it.plat == "Desserts" || it.plat == "Gâteaux" })
        // liste déjà mélangée : le premier parmi les mieux notés (favori, photo)
        for (test in wanted) pool.filter { test(it) && it.id !in out }.maxByOrNull { (if (it.favorite) 3 else 0) + (if (it.image.isNotBlank()) 1 else 0) }?.let { out += it.id }
        return out
    }

    private val KEEP_PLATS = setOf("Plats", "Soupes", "Sauces et bases", "Desserts", "Gâteaux", "Pains", "Accompagnements", "Tartes et cakes salés", "Petit-déjeuner", "Confiseries", "Entrées")
    private val NOT_AHEAD = Regex("\\b(frites?|salade verte|tartare|carpaccio|ceviche|smoothie|milk ?shake|omelette|souffle|cocktail|mojito|granite|chantilly|oeufs? (mollets?|poches?|brouilles?)|tempura|beignets?|chips|fries|green salad|fried eggs?|poached eggs?|scrambled eggs?|fritters?)\\b")
    private val ODOR = Regex("\\b(ail|oignons?|echalotes?|poireaux?|curry|cumin|piment|harissa|gingembre|citronnelle|lardons?|bacon|chorizo|anchois|munster|maroilles|roquefort|garlic|onions?|shallots?|leeks?|chilli|ginger|lemongrass|anchov(y|ies)|blue cheese)\\b")
    private val FISH = Regex("\\b(poisson|saumon|thon|cabillaud|colin|merlu|lieu|sardines?|maquereaux?|truite|dorade|crevettes?|moules?|calamars?|seiche|crabe|fruits de mer|surimi|petoncles?|coquillages?|crustaces?|saint-jacques|st-jacques|saint jacques|gambas|langoustines?|homard|ecrevisses?|huitres?|palourdes?|poulpes?|encornets?|lottes?|rougets?|harengs?|haddock|eglefin|fletan|turbot|tilapia|pangasius|soles?|raies?|perches?|limande|espadon|bulots?|praires?|anguille|chipirons?|tourteau|fish|salmon|tuna|cod|haddock|pollock|hake|sardines?|mackerel|trout|bream|prawns?|shrimps?|mussels?|squid|crab|seafood|scallops?|lobster|crayfish)\\b")
    private val MEAT = Regex("\\b(viande|boeuf|veau|porc|agneau|poulet|dinde|canard|lapin|saucisses?|jambon|lardons?|chorizo|merguez|steak|hache|meat|beef|veal|pork|lamb|chicken|turkey|duck|rabbit|sausages?|ham|bacon|steak|mince)\\b")
    private val RICE = Regex("\\b(riz|risotto|paella|biryani|pilaf|arroz|rice)\\b")
    private val CREAM = Regex("\\b(creme anglaise|creme patissiere|mousse|tiramisu|panna cotta|flan|creme brulee|ile flottante|mayonnaise|aioli|custard|creme brulee|meringue)\\b")
    private val DOUGH = Regex("\\b(pate a pizza|pate brisee|pate sablee|pate feuilletee|pate a pain|pate a crepes?|pate a gaufres?|pizza dough|shortcrust pastry|puff pastry|bread dough|pancake batter|waffle batter)\\b")
    private val DRY_ONLY = Regex("\\b(chapelure|sucre glace|sucre vanille|poudre|epices? moulues?|gomasio|praline|concassees?|breadcrumbs|icing sugar|vanilla sugar|powder|ground spices?)\\b")
    private val LIQUID = Regex("\\b(eau|lait|creme|huile|bouillon|jus|vin|sauce|water|milk|cream|oil|stock|juice|wine)\\b")
    private val CLEAN = Regex("^(nettoyage|rincage|prelavage|detartrage|cleaning|rinse|pre-wash|descaling)")
}
