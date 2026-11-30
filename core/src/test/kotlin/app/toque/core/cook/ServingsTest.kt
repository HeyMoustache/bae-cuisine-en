package app.toque.core.cook

import app.toque.core.recipes.Ingredient
import org.junit.Assert.assertEquals
import org.junit.Test

/** Mêmes chiffres que scaleDisp() du téléphone (valeurs produites par app.js). */
class ServingsTest {
    private fun check(qty: String, unit: String, f: Number, want: String) = assertEquals("$qty $unit ×$f", want, Servings.qty(qty, unit, f.toDouble()))

    @Test fun sameAsPhone() {
        check("400", "g", 0.5, "200 g")
        check("1", "", 0.5, "½")
        check("3", "", 0.5, "1½")
        check("2", "", 0.5, "1")
        check("1/2", "", 0.5, "¼")
        check("1,5", "kg", 0.5, "¾ kg")
        check("800", "g", 2, "1.6 kg")
        check("600", "ml", 2, "1.2 l")
        check("50", "cl", 2.5, "1.25 l")
        check("2-3", "", 0.5, "1 to 1.5")
        check("1 à 2", "c. à soupe", 0.5, "0.5 to 1 c. à soupe")
        check("1", "tbsp", 0.5, "½ tbsp")
        check("250", "g", 0.75, "190 g")
        check("0.5", "l", 3, "1½ l")
        check("12", "", 0.5, "6")
        check("7", "", 0.5, "3½")
        check("3", "", 1.5, "4½")
        check("1", "tsp", 0.25, "¼ tsp")
        check("pinch", "", 0.5, "pinch")
        check("", "", 0.5, "")
        check("100", "g", 1.3333333333333333, "135 g")
        check("35", "g", 0.5, "18 g")
        check("2.5", "dl", 0.5, "1¼ dl")
        check("150", "g", 4, "600 g")
        check("1", "clove", 0.5, "½ clove")
    }

    @Test fun household() {
        assertEquals(2, Servings.forHousehold(2, 4, "Plats"))
        assertEquals(2, Servings.forHousehold(2, 1, "Soupes"))
        assertEquals(4, Servings.forHousehold(9, 1, "Plats"))     // au plus 4 × la recette
        assertEquals(0, Servings.forHousehold(2, 8, "Gâteaux"))   // un gâteau reste entier
        assertEquals(0, Servings.forHousehold(2, 6, "Pains"))
        assertEquals(0, Servings.forHousehold(0, 4, "Plats"))
        assertEquals(0, Servings.forHousehold(2, 0, "Plats"))
    }

    @Test fun display() {
        assertEquals("200 g chicken, diced", Servings.display(Ingredient("400", "g", "chicken", "diced"), 0.5))
        assertEquals("½ onion", Servings.display(Ingredient("1", "", "onion"), 0.5))
        assertEquals("salt", Servings.display(Ingredient("", "", "salt"), 0.5))
        assertEquals("1 onion", Servings.display(Ingredient("1", "", "onion"), 1.0))
        assertEquals(0.5, Servings.factor(2, 4), 1e-9)
        assertEquals(1.0, Servings.factor(2, 0), 1e-9)
    }
}
