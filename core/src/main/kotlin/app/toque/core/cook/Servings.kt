package app.toque.core.cook

import app.toque.core.recipes.Ingredient

/**
 * Quantités affichées pour un autre nombre de parts : portage exact de scaleDisp(), scaleQty(),
 * niceQty() et fmtNum() du téléphone (app.js), pour que le robot et le téléphone montrent les mêmes chiffres.
 */
object Servings {
    /** Plats qui ne se comptent pas « par personne » : le réglage Foyer ne les touche pas (comme NOT_PER_PERSON du téléphone). */
    private val NOT_PER_PERSON = setOf("sauces et bases", "bases sucrees", "pains", "confiseries", "gateaux", "patisserie", "biscuits", "boissons", "bebe")

    /** Parts par défaut d'une recette pour ce foyer (0 = comme la recette). */
    fun forHousehold(household: Int, servings: Int, plat: String): Int =
        if (household > 0 && servings > 0 && Norm.of(plat) !in NOT_PER_PERSON) minOf(servings * 4, household) else 0

    /** Facteur pour [people] parts ; 1 si la recette ne dit pas pour combien. */
    fun factor(people: Int, servings: Int): Double = if (people > 0 && servings > 0) people.toDouble() / servings else 1.0

    /** Texte de l'ingrédient (quantité, unité, nom, note) pour le facteur [f]. */
    fun display(i: Ingredient, f: Double): String {
        if (f == 1.0) return i.display
        return buildString {
            val q = qty(i.qty, i.unit, f)
            if (q.isNotBlank()) append(q).append(' ')
            append(i.name.trim())
            if (i.note.isNotBlank()) append(", ").append(i.note.trim())
        }
    }

    // ------------------------------------------------------------------ portage de app.js

    private val FRAC = mapOf("0,25" to "¼", "0,5" to "½", "0,75" to "¾", "0,33" to "⅓", "0,3" to "⅓", "0,66" to "⅔", "0,7" to "¾")
    private val SLASH = mapOf("1/2" to "½", "1/4" to "¼", "3/4" to "¾", "1/3" to "⅓", "2/3" to "⅔")
    private val DOT = Regex("(\\d)\\.(\\d)")
    private val COMMA = Regex("(\\d),(\\d)")
    private val DEC = Regex("^(\\d*)(?:,(\\d+))?$")
    private val FRACTION = Regex("^(\\d+)/(\\d+)$")
    private val RANGE = Regex("^([\\d.]+)\\s*(-|à|a|to)\\s*([\\d.]+)$")
    private val LEAD = Regex("^\\s*[+-]?(\\d+(\\.\\d*)?|\\.\\d+)([eE][+-]?\\d+)?")
    private val PLAIN = Regex("^[\\d.]+$")

    /** String(n) de JavaScript. */
    private fun js(d: Double): String = BowlLoad.jsNumber(d)

    /** parseFloat() de JavaScript : NaN sans nombre en tête. */
    private fun parseFloat(s: String): Double = LEAD.find(s)?.value?.trim()?.toDoubleOrNull() ?: Double.NaN

    private val NICE_FRAC = listOf(0.25 to "25", 1.0 / 3 to "33", 0.5 to "5", 2.0 / 3 to "66", 0.75 to "75")

    fun fmtNum(x: Double): String {
        if (x >= 100) return js((Math.round(x / 5) * 5).toDouble())
        if (x >= 10) return js(Math.round(x).toDouble())
        val w = Math.floor(x)
        val fr = NICE_FRAC.firstOrNull { Math.abs(x - w - it.first) < 0.03 }
        return if (fr != null) w.toLong().toString() + "." + fr.second else js(Math.round(x * 10) / 10.0)
    }

    fun niceQty(q: String): String {
        if (q.isEmpty()) return q
        val t = DOT.replace(q.trim(), "$1,$2")
        SLASH[t]?.let { return it }
        val m = DEC.find(t)
        if (m != null && m.groups[2] != null) {
            FRAC["0," + m.groupValues[2]]?.let { fr -> val w = m.groupValues[1]; return (if (w.isNotEmpty() && w != "0") w else "") + fr }
        }
        return COMMA.replace(t, "$1.$2")
    }

    fun scaleQty(q: String, f: Double): String {
        if (q.isEmpty() || f == 1.0) return q
        val s = q.replaceFirst(",", ".").trim()
        FRACTION.find(s)?.let { return fmtNum(it.groupValues[1].toDouble() / it.groupValues[2].toDouble() * f) }
        RANGE.find(s)?.let { m ->
            val a = parseFloat(m.groupValues[1]); val b = parseFloat(m.groupValues[3])
            return fmtNum(a * f) + " to " + fmtNum(b * f)
        }
        val n = parseFloat(s)
        return if (n.isNaN()) q else fmtNum(n * f)
    }

    /** Quantité + unité à l'échelle : g → kg et ml/cl → l au-delà de 1 kg / 1 l, pièces arrondies au demi. */
    fun qty(qty: String, unit: String, f: Double): String {
        val u = unit.trim()
        val nu = Norm.of(u)
        if (qty.isEmpty()) return u
        val s = qty.replaceFirst(",", ".").trim()
        val n = if (PLAIN.matches(s)) parseFloat(s) else Double.NaN
        if (!n.isNaN()) {
            val v = n * f
            fun kg(x: Double, big: String) = js(Math.round(x / 1000 * 20) / 20.0) + " " + big
            if ((nu == "g" || nu == "ml") && v >= 1000) return kg(v, if (nu == "g") "kg" else "l")
            if (nu == "cl" && v >= 100) return kg(v * 10, "l")
            if (nu == "") {
                val r = if (v < 1) maxOf(.5, Math.round(v * 2) / 2.0) else if (v < 10) Math.round(v * 2) / 2.0 else Math.round(v).toDouble()
                return niceQty(js(r).replace(".", ","))
            }
        }
        return listOf(niceQty(scaleQty(qty, f)), u).filter { it.isNotEmpty() }.joinToString(" ")
    }
}
