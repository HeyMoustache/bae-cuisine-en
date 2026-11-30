package app.toque.ui.screens

import app.toque.web.WebControl
import app.toque.ui.Scenes
import app.toque.ui.Parts
import app.toque.core.cook.StepAnalysis
import android.view.Gravity
import android.view.View
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import app.toque.core.i18n.I18n
import app.toque.core.i18n.tr
import app.toque.core.recipes.McOnline
import app.toque.core.recipes.Recipe
import app.toque.recipes.Reviews
import app.toque.ui.Icon
import app.toque.ui.ImageLoader
import app.toque.ui.MainActivity
import app.toque.ui.Screen
import app.toque.ui.Ui

/** Fiche recette : ingrédients à gauche, étapes à droite, « Cuisiner » pour le pas-à-pas. */
class RecipeScreen(a: MainActivity, private val recipe: Recipe, plan: app.toque.core.cook.CookPlan? = null) : Screen(a) {
    override val tab = "recettes"
    override val title = recipe.title
    private val plan = plan ?: StepAnalysis.plan(recipe)
    /** Parts choisies : celles du foyer (Réglages) pour un plat « par personne », sinon celles de la recette. */
    private var people = app.toque.core.cook.Servings.forHousehold(app.toque.web.WebControl.store?.household() ?: 0, recipe.servings,
        app.toque.web.RecipeClass.classify(recipe).plat).takeIf { it > 0 } ?: recipe.servings
    private val factor: Double get() = app.toque.core.cook.Servings.factor(people, recipe.servings)
    private lateinit var peopleValue: TextView
    private lateinit var favIcon: Icon
    private lateinit var favLabel: TextView

    override fun build(): View {
        val root = Ui.horizontal(c, Gravity.TOP)
        root.setPadding(Ui.u(20), Ui.u(4), Ui.u(20), Ui.u(14))

        // ---- colonne gauche
        val left = Ui.vertical(c)
        val header = FrameLayout(c)
        header.background = Ui.gradient(Ui.placeholderColors(recipe.title), 24f)
        header.addView(Ui.text(c, Ui.initials(recipe.title), 70f, 0x44FFFFFF, Ui.THIN), Ui.flp(Ui.WRAP, Ui.WRAP, Gravity.CENTER))
        val img = app.toque.ui.PhotoView(c, Ui.uf(24f))
        header.addView(img, Ui.flp())
        ImageLoader.load(img, a.app.recipes.imageFile(recipe.image), Ui.u(420))
        left.addView(header, LinearLayout.LayoutParams(Ui.MATCH, 0, 1f))

        val meta = Ui.horizontal(c)
        fun fact(v: String, label: String) {
            val box = Ui.vertical(c, Gravity.CENTER)
            box.background = Ui.round(Ui.SURFACE, 16f)
            box.addView(Ui.text(c, v, 19f, Ui.TEXT, Ui.DISPLAY), Ui.lp(Ui.WRAP, Ui.WRAP))
            box.addView(Ui.text(c, label, 14f, Ui.TEXT2), Ui.lp(Ui.WRAP, Ui.WRAP, t = 2))
            meta.addView(box, LinearLayout.LayoutParams(0, Ui.u(58), 1f).apply { if (meta.childCount > 0) leftMargin = Ui.u(8) })
        }
        if (recipe.totalMinutes > 0) fact(Parts.minutes(recipe.totalMinutes), "in total")
        if (recipe.servings > 0) {
            // − 2 + : mêmes bornes que le téléphone (1 à 4 × la recette)
            val box = Ui.vertical(c, Gravity.CENTER)
            box.background = Ui.round(Ui.SURFACE, 16f)
            val row = Ui.horizontal(c, Gravity.CENTER)
            fun step(sign: Int) = Ui.text(c, if (sign < 0) "−" else "+", 24f, Ui.ACCENT, Ui.DISPLAY).apply {
                gravity = Gravity.CENTER
                isClickable = true
                contentDescription = if (sign < 0) "One person fewer" else "One more person"
                background = Ui.pressable(Ui.round(0, 12f), 12f)
                setOnClickListener { setPeople(people + sign) }
            }
            row.addView(step(-1), LinearLayout.LayoutParams(Ui.u(44), Ui.u(40)))
            peopleValue = Ui.text(c, "$people", 19f, Ui.TEXT, Ui.DISPLAY).apply { gravity = Gravity.CENTER }
            row.addView(peopleValue, LinearLayout.LayoutParams(Ui.u(34), Ui.WRAP))
            row.addView(step(1), LinearLayout.LayoutParams(Ui.u(44), Ui.u(40)))
            box.addView(row, Ui.lp(Ui.WRAP, Ui.WRAP))
            box.addView(Ui.text(c, "servings", 14f, Ui.TEXT2), Ui.lp(Ui.WRAP, Ui.WRAP))
            meta.addView(box, LinearLayout.LayoutParams(0, Ui.u(58), 1.5f).apply { if (meta.childCount > 0) leftMargin = Ui.u(8) })
            refreshPeople()
        }
        fact(when (recipe.difficulty) { 1 -> tr("Facile"); 2 -> tr("Moyen"); else -> tr("Difficile") }, "difficulty")
        fact("${plan.stops}", if (plan.stops == 1) "stop" else "stops")
        left.addView(meta, Ui.lp(Ui.MATCH, Ui.WRAP, t = 12))

        val fav = Ui.button(c, "", Ui.Style.SECONDARY, Icon.Kind.STAR, height = 54, textSize = 17f) { toggleFavorite() }
        favIcon = fav.getChildAt(0) as Icon
        favLabel = Ui.text(c, "", 17f, Ui.TEXT, Ui.MEDIUM)
        fav.addView(favLabel, LinearLayout.LayoutParams(Ui.WRAP, Ui.WRAP).apply { leftMargin = Ui.u(8) })
        val more = Ui.horizontal(c)
        more.addView(Ui.button(c, "Ready by", Ui.Style.SECONDARY, Icon.Kind.CLOCK, height = 54, textSize = 17f) { RecipeSheets.ready(a, recipe) }, LinearLayout.LayoutParams(0, Ui.WRAP, 1f).apply { rightMargin = Ui.u(8) })
        more.addView(fav, LinearLayout.LayoutParams(0, Ui.WRAP, 1f))
        left.addView(more, Ui.lp(Ui.MATCH, Ui.WRAP, t = 10))
        if (recipe.id.startsWith("user-")) left.addView(Ui.button(c, "Edit my recipe", Ui.Style.GHOST, Icon.Kind.SETTINGS, height = 50, textSize = 17f) { a.push(CreateScreen(a, recipe)) }, Ui.lp(Ui.MATCH, Ui.WRAP, t = 8))
        else left.addView(Ui.button(c, "I'm missing an ingredient", Ui.Style.GHOST, Icon.Kind.SWAP, height = 50, textSize = 17f) { RecipeSheets.missing(a, recipe) }, Ui.lp(Ui.MATCH, Ui.WRAP, t = 8))
        root.addView(left, LinearLayout.LayoutParams(Ui.u(320), Ui.MATCH).apply { rightMargin = Ui.u(18) })

        // ---- colonne droite : onglets
        val right = Ui.vertical(c)
        tabsRow = Ui.horizontal(c)
        tabsRow.background = Ui.round(Ui.SURFACE2, 18f)
        tabsRow.setPadding(Ui.u(5), Ui.u(5), Ui.u(5), Ui.u(5))
        right.addView(tabsRow, Ui.lp(Ui.MATCH, Ui.WRAP))
        panel = FrameLayout(c)
        right.addView(panel, LinearLayout.LayoutParams(Ui.MATCH, 0, 1f).apply { topMargin = Ui.u(8) })
        val go = Ui.horizontal(c)
        val started = a.app.sessions.of(recipe.id)
        go.addView(Ui.button(c, if (started != null && !started.auto) "Resume (step ${started.step + 1})" else "Step by step", Ui.Style.SECONDARY, Icon.Kind.LIST, height = 64, textSize = if (started != null && !started.auto) 17f else 20f) {
            val s = a.app.sessions.of(recipe.id)
            if (s != null && !s.auto) RecipeSheets.sessions(a, recipe.id) else if (tooBig()) Unit else a.push(CookScreen(a, recipe, 0, scale = factor))
        }, LinearLayout.LayoutParams(0, Ui.WRAP, 0.8f).apply { rightMargin = Ui.u(10) })
        go.addView(Ui.button(c, if (started?.auto == true) "Resume (step ${started.step + 1})" else "Start", Ui.Style.PRIMARY, Icon.Kind.PLAY, height = 64, textSize = if (started?.auto == true) 18f else 20f) {
            val s = a.app.sessions.of(recipe.id)
            if (s != null && s.auto) RecipeSheets.sessions(a, recipe.id) else if (!tooBig()) launch(plan.hotBlend)
        }, LinearLayout.LayoutParams(0, Ui.WRAP, 1f))
        right.addView(go, Ui.lp(Ui.MATCH, Ui.WRAP, t = 10))
        root.addView(right, LinearLayout.LayoutParams(0, Ui.MATCH, 1f))
        refreshFavorite()
        showTab(0)
        return root
    }

    private fun setPeople(n: Int) {
        val v = n.coerceIn(1, recipe.servings * 4)
        if (v == people) return
        people = v
        refreshPeople()
        if (::panel.isInitialized) showTab(shownTab)
    }

    private fun refreshPeople() {
        peopleValue.text = "$people"
        peopleValue.setTextColor(if (factor != 1.0) Ui.ACCENT else Ui.TEXT)
    }

    /** Trop pour le bol aux parts choisies : on le dit avant de lancer (le moteur refuserait aussi). */
    private fun tooBig(): Boolean {
        val msg = app.toque.core.cook.BowlLoad.check(recipe, factor) ?: return false
        a.toast(msg, Ui.WARN)
        return true
    }

    private var shownTab = 0
    private lateinit var tabsRow: LinearLayout
    private lateinit var panel: FrameLayout
    private val checked = HashSet<String>()

    private fun showTab(which: Int) {
        shownTab = which
        tabsRow.removeAllViews()
        val api = McOnline.apiIdOf(recipe.id)
        val names = ArrayList<String>()
        names += "Ingredients · ${recipe.allIngredients.size}"
        names += "In pictures"
        if (api != null) names += "Reviews"
        for ((k, n) in names.withIndex()) {
            val t = Ui.text(c, n, 17f, if (k == which) Ui.TEXT else Ui.TEXT2, Ui.MEDIUM).apply { gravity = Gravity.CENTER }
            t.background = Ui.pressable(Ui.round(if (k == which) Ui.SURFACE3 else 0, 14f), 14f)
            t.isClickable = true
            t.setOnClickListener { showTab(k) }
            tabsRow.addView(t, LinearLayout.LayoutParams(0, Ui.u(46), 1f))
        }
        panel.removeAllViews()
        panel.addView(when (which) { 0 -> ingredientsTab(); 1 -> imagesTab(); else -> reviewsTab(api!!) }, Ui.flp())
    }

    /** Deux colonnes à cocher, comme sur la maquette. */
    private fun ingredientsTab(): View {
        val col = Ui.vertical(c)
        if (factor != 1.0) {
            val over = app.toque.core.cook.BowlLoad.check(recipe, factor)
            col.addView(Ui.text(c, over ?: "Quantities adjusted for $people servings (×${app.toque.core.cook.Servings.fmtNum(factor)}). The robot will weigh the new quantities; cooking times stay as in the recipe — taste and cook longer if needed.",
                16f, if (over != null) Ui.WARN else Ui.TEXT2).apply { setLineSpacing(0f, 1.1f) }, Ui.lp(t = 6, b = 4))
        }
        for (g in recipe.ingredients) {
            if (g.title.isNotBlank()) col.addView(Ui.text(c, g.title, 17f, Ui.ACCENT, Ui.MEDIUM), Ui.lp(t = 8, b = 2))
            for (pair in g.items.chunked(2)) {
                val line = Ui.horizontal(c, Gravity.TOP)
                for ((k, it) in pair.withIndex()) line.addView(ingredient(it), LinearLayout.LayoutParams(0, Ui.WRAP, 1f).apply { if (k == 0) rightMargin = Ui.u(14) })
                if (pair.size == 1) line.addView(View(c), LinearLayout.LayoutParams(0, 1, 1f))
                col.addView(line)
            }
        }
        if (recipe.ingredients.isEmpty()) col.addView(Ui.text(c, tr("Pas de liste d'ingrédients."), 17f, Ui.TEXT3), Ui.lp(t = 8))
        return Ui.scroll(c, col)
    }

    private val owned by lazy { app.toque.web.WebControl.store?.fridge() ?: emptyList() }

    private fun ingredient(ing: app.toque.core.recipes.Ingredient): View {
        val text = app.toque.core.cook.Servings.display(ing, factor)
        val name = ing.name
        val pots = app.toque.recipes.Pots.get(c)
        val mine = pots.alternatives(ing, owned, factor).firstOrNull()
        val alts = pots.alternatives(ing).map { it.text.removePrefix("≈ ") + if (it.pot.tip.isEmpty()) "" else " (" + it.pot.tip + ")" } + Scenes.substitutes(c, name)
        val row = Ui.horizontal(c, Gravity.CENTER_VERTICAL)
        row.setPadding(0, Ui.u(9), 0, Ui.u(9))
        val box = FrameLayout(c)
        val t = Ui.text(c, text, 18f, Ui.TEXT).apply { setLineSpacing(0f, 1.05f) }
        val scaled = factor != 1.0 && ing.qty.isNotBlank()
        fun paint() {
            val on = text in checked
            box.removeAllViews()
            box.background = if (on) Ui.round(Ui.OK, 8f) else Ui.round(0, 8f, Ui.TEXT3, 1.5f)
            if (on) box.addView(Icon(c, Icon.Kind.CHECK, Ui.BG), Ui.flp(Ui.u(18), Ui.u(18), Gravity.CENTER))
            t.setTextColor(if (on) Ui.TEXT3 else if (scaled) Ui.ACCENT else Ui.TEXT)
            t.paintFlags = if (on) t.paintFlags or android.graphics.Paint.STRIKE_THRU_TEXT_FLAG else t.paintFlags and android.graphics.Paint.STRIKE_THRU_TEXT_FLAG.inv()
        }
        row.addView(box, LinearLayout.LayoutParams(Ui.u(26), Ui.u(26)).apply { rightMargin = Ui.u(12) })
        val words = Ui.vertical(c)
        words.addView(t)
        // un petit pot qu'on a déjà : la dose est donnée d'office
        if (mine != null) words.addView(Ui.text(c, "or " + mine.text, 16f, Ui.ACCENT).apply { setLineSpacing(0f, 1.05f) }, Ui.lp(t = 3))
        row.addView(words, LinearLayout.LayoutParams(0, Ui.WRAP, 1f))
        if (alts.isNotEmpty()) {
            // pastille de 40 à l'écran, mais zone d'appui de 56 : sur l'écran du robot, 40 se rate facilement
            val icon = Icon(c, Icon.Kind.SWAP, Ui.ACCENT)
            icon.setPadding(Ui.u(9), Ui.u(9), Ui.u(9), Ui.u(9))
            icon.background = Ui.pressable(Ui.round(Ui.ACCENT_BG, 20f), 20f)
            icon.isDuplicateParentStateEnabled = true
            val swap = FrameLayout(c)
            swap.addView(icon, Ui.flp(Ui.u(40), Ui.u(40), Gravity.CENTER))
            swap.isClickable = true
            swap.contentDescription = "Replace " + name
            swap.setOnClickListener { RecipeSheets.replace(a, name, alts) }
            row.addView(swap, LinearLayout.LayoutParams(Ui.u(56), Ui.u(56)).apply { leftMargin = Ui.u(4) })
        }
        row.isClickable = true
        row.setOnClickListener { if (!checked.remove(text)) checked += text; paint() }
        paint()
        return row
    }

    /** La recette en images : le geste du robot en 3D, le réglage en gros, puis le texte de l'étape. */
    private fun imagesTab(): View {
        val col = Ui.vertical(c)
        for ((i, st) in plan.steps.withIndex()) {
            val sc = Scenes.of(st)
            val card = Ui.horizontal(c, Gravity.TOP)
            card.background = Ui.round(Ui.SURFACE, 18f)
            card.setPadding(Ui.u(10), Ui.u(10), Ui.u(16), Ui.u(10))
            val art = FrameLayout(c)
            art.background = Ui.round(Ui.SURFACE2, 18f)
            if (sc.image != null) art.addView(Parts.scene(c, sc.image), Ui.flp()) else art.addView(Icon(c, Icon.Kind.POT, Ui.TEXT3), Ui.flp(Ui.u(44), Ui.u(44), Gravity.CENTER))
            val n = Ui.text(c, "${i + 1}", 16f, Ui.ON_ACCENT, Ui.DISPLAY).apply { gravity = Gravity.CENTER; background = Ui.round(Ui.ACCENT, 14f) }
            art.addView(n, Ui.flp(Ui.u(28), Ui.u(28), Gravity.TOP or Gravity.START).apply { setMargins(Ui.u(6), Ui.u(6), 0, 0) })
            card.addView(art, LinearLayout.LayoutParams(Ui.u(128), Ui.u(150)).apply { rightMargin = Ui.u(16) })
            val txt = Ui.vertical(c)
            txt.addView(Ui.text(c, sc.verb, 16f, Ui.ACCENT, Ui.MEDIUM))
            txt.addView(Parts.title(c, sc.key, 30f), Ui.lp(t = 2))
            if (sc.note.isNotEmpty()) txt.addView(Ui.text(c, sc.note, 15f, Ui.TEXT2), Ui.lp(t = 2))
            val need = app.toque.core.cook.StepDoses.of(recipe, i, factor).joinToString("  ·  ") { it.text }
            if (need.isNotEmpty()) txt.addView(Ui.text(c, need, 18f, Ui.ACCENT, Ui.MEDIUM).apply { setLineSpacing(0f, 1.12f) }, Ui.lp(t = 8))
            if (st.text.isNotBlank()) txt.addView(Ui.text(c, st.text, 18f, Ui.TEXT).apply { setLineSpacing(0f, 1.12f) }, Ui.lp(t = 8))
            card.addView(txt, LinearLayout.LayoutParams(0, Ui.WRAP, 1f))
            col.addView(card, Ui.lp(Ui.MATCH, Ui.WRAP, b = 10))
        }
        return Ui.scroll(c, col)
    }

    private fun reviewsTab(apiId: Long): View {
        (reviewsBox.parent as? android.view.ViewGroup)?.removeView(reviewsBox)
        if (reviewsBox.childCount == 0) {
            reviewsBox.addView(section(if (recipe.ratingCount > 0)
                tr("Avis · %s/5 (%d notes)", rating(recipe.rating), recipe.ratingCount) else tr("Avis")))
            if (recipe.author.isNotBlank()) reviewsBox.addView(Ui.text(c, tr("Par %s", authorName(recipe.author)), 16f, Ui.TEXT2), Ui.lp(t = 6))
            reviewsBox.addView(reviewsState, Ui.lp(t = 10))
            loadReviews(apiId, 1)
        }
        return Ui.scroll(c, reviewsBox)
    }

    /** Le robot enchaîne tout seul, s'arrête pour les ajouts (même moteur que le téléphone). */
    private fun launch(hotBlend: Boolean) {
        fun go(ok: Boolean) {
            val err = WebControl.cook(recipe.id, ok, scale = factor)
            if (err != null) { a.app.log.write("programme", "refusé : $err"); a.cue(app.toque.ui.Sounds.Cue.REFUSED); a.toast(err, Ui.WARN) } else a.push(RunScreen(a))
        }
        if (hotBlend) a.confirm("Hot blending", "This recipe blends hot contents: measuring cup in place, bowl not overfilled, keep your distance.", "OK", icon = Icon.Kind.THERMO) { view.post { checkAndGo { go(true) } } }
        else checkAndGo { go(false) }
    }

    /** Avant de lancer : une autre recette qui attend se met de côté ; puis ce qui manque est montré en direct, le bouton s'allume quand tout est bon. */
    private fun checkAndGo(go: () -> Unit) {
        // la recette commence par « ajoute… » : le couvercle peut rester ouvert
        val needLid = plan.steps.firstOrNull()?.stop == app.toque.core.cook.Stop.AUTO
        val card = Ui.card(c, 26f, Ui.SURFACE2)
        card.setPadding(Ui.u(30), Ui.u(26), Ui.u(30), Ui.u(22))
        card.addView(Parts.title(c, "Start", 30f))
        card.addView(Ui.ellipsize(Ui.text(c, recipe.title, 18f, Ui.TEXT2)), Ui.lp(t = 4, b = 14))
        val rows = Ui.vertical(c)
        card.addView(rows)
        card.addView(Ui.text(c, "The robot carries on by itself and stops when it needs you. Stay in the kitchen.", 16f, Ui.TEXT2).apply { setLineSpacing(0f, 1.2f) }, Ui.lp(t = 14))
        val buttons = Ui.horizontal(c)
        buttons.addView(Ui.button(c, "Cancel", Ui.Style.GHOST, height = 62) { a.closeOverlay() }, LinearLayout.LayoutParams(0, Ui.WRAP, 1f).apply { rightMargin = Ui.u(12) })
        val start = Ui.button(c, "Start", Ui.Style.PRIMARY, Icon.Kind.PLAY, height = 62) { a.closeOverlay(); go() }
        buttons.addView(start, LinearLayout.LayoutParams(0, Ui.WRAP, 1.3f))
        card.addView(buttons, Ui.lp(Ui.MATCH, Ui.WRAP, t = 22))
        var shown = ""
        fun draw() {
            val s = a.snapshot
            val list = ArrayList<Pair<String, Boolean>>()
            list += (if (s.hasFault) s.faultMessage else if (s.ready) "Robot ready" else "Motor base not connected") to (s.ready && !s.hasFault)
            list += (if (s.hasSample && s.bowlDetected) "Bowl in place" else "Put the bowl in") to (s.hasSample && s.bowlDetected)
            if (needLid) list += (if (s.hasSample && !s.lidOpen) "Lid closed" else "Close the lid") to (s.hasSample && !s.lidOpen)
            if (s.busy) list += "A programme is already running" to false
            val k = list.toString()
            if (k == shown) return
            shown = k
            rows.removeAllViews()
            for ((t, ok) in list) {
                val row = Ui.horizontal(c)
                row.addView(Icon(c, if (ok) Icon.Kind.CHECK else Icon.Kind.WARNING, if (ok) Ui.OK else Ui.WARN), LinearLayout.LayoutParams(Ui.u(26), Ui.u(26)).apply { rightMargin = Ui.u(14) })
                row.addView(Ui.text(c, t, 21f, if (ok) Ui.TEXT else Ui.WARN, Ui.MEDIUM))
                rows.addView(row, Ui.lp(Ui.MATCH, Ui.WRAP, t = 12))
            }
            Ui.setButtonEnabled(start, list.all { it.second })
        }
        draw()
        a.showOverlay(card, 560)
        val live = object : Runnable {
            override fun run() {
                if (card.parent == null) return
                draw()
                card.postDelayed(this, 300)
            }
        }
        card.postDelayed(live, 300)
    }

    // ------------------------------------------------------------------ avis

    private val reviewsBox by lazy { Ui.vertical(c) }
    private val reviewsState by lazy { Ui.text(c, "", 16f, Ui.TEXT3) }
    private var moreButton: View? = null
    private var loading = false

    private fun loadReviews(apiId: Long, page: Int) {
        if (loading) return
        loading = true
        reviewsState.visibility = View.VISIBLE
        reviewsState.text = tr("Chargement des avis…")
        Thread {
            val result = try {
                Reviews.load(apiId, page)
            } catch (e: Exception) {
                null
            }
            reviewsBox.post {
                loading = false
                if (result == null) {
                    reviewsState.text = tr("Avis indisponibles (pas de connexion ?)")
                    return@post
                }
                showReviews(apiId, result)
            }
        }.start()
    }

    private fun showReviews(apiId: Long, p: McOnline.ReviewPage) {
        moreButton?.let { reviewsBox.removeView(it) }
        moreButton = null
        if (p.page == 1 && p.reviews.isEmpty()) {
            reviewsState.text = tr("Pas encore de commentaire sur cette recette.")
            return
        }
        reviewsState.visibility = View.GONE
        for (r in p.reviews) reviewsBox.addView(reviewRow(r), Ui.lp(t = 14))
        if (p.page < p.totalPages) {
            val shown = reviewsBox.childCount - 2
            val more = Ui.button(c, tr("Voir plus d'avis (%d sur %d)", shown, p.total), Ui.Style.GHOST, height = 50, textSize = 16f) {
                loadReviews(apiId, p.page + 1)
            }
            moreButton = more
            reviewsBox.addView(more, Ui.lp(Ui.WRAP, Ui.WRAP, t = 12))
        }
    }

    private fun reviewRow(r: McOnline.Review): View {
        val box = Ui.vertical(c)
        box.background = Ui.round(Ui.SURFACE2, 16f)
        box.setPadding(Ui.u(16), Ui.u(12), Ui.u(16), Ui.u(12))
        val head = Ui.horizontal(c)
        head.addView(Ui.text(c, "★".repeat(r.rating) + "☆".repeat(5 - r.rating), 17f, Ui.ACCENT), Ui.lp(Ui.WRAP, Ui.WRAP, r = 12))
        val who = listOf(r.author.ifBlank { tr("Anonyme") }, r.date).filter { it.isNotBlank() }.joinToString(" · ")
        head.addView(Ui.ellipsize(Ui.text(c, who, 15f, Ui.TEXT3)), LinearLayout.LayoutParams(0, Ui.WRAP, 1f))
        box.addView(head)
        if (r.message.isNotBlank()) {
            box.addView(Ui.text(c, r.message, 17f, Ui.TEXT).apply { setLineSpacing(0f, 1.12f) }, Ui.lp(t = 6))
        }
        if (r.reply.isNotBlank()) {
            box.addView(Ui.text(c, tr("Réponse de Monsieur Cuisine : %s", r.reply), 15f, Ui.TEXT2)
                .apply { setLineSpacing(0f, 1.1f) }, Ui.lp(t = 8))
        }
        return box
    }

    private fun rating(v: Double): String = String.format(I18n.locale, "%.1f", v)

    private fun authorName(name: String): String =
        if (name.equals("Monsieur Cuisine Official", ignoreCase = true)) tr("Monsieur Cuisine (recette officielle)") else name

    private fun section(t: String): TextView =
        Ui.text(c, t.uppercase(), 15f, Ui.TEXT2, Ui.MEDIUM).apply { letterSpacing = 0.08f; setPadding(0, Ui.u(10), 0, 0) }

    private fun toggleFavorite() {
        val now = !a.app.recipes.isFavorite(recipe.id)
        a.app.recipes.setFavorite(recipe.id, now)
        refreshFavorite()
        a.toast(if (now) tr("Ajoutée aux favoris") else tr("Retirée des favoris"))
    }

    private fun refreshFavorite() {
        val f = a.app.recipes.isFavorite(recipe.id)
        favIcon.set(if (f) Icon.Kind.STAR_FILLED else Icon.Kind.STAR)
        favIcon.color = if (f) Ui.ACCENT else Ui.TEXT
        favLabel.text = tr("Favori")
    }
}
