package app.toque.core.i18n

/**
 * Display names for the recipe classification keys (theme, cuisine, dish type).
 * The keys themselves stay in French everywhere (code, recipes, data files): only what is shown changes.
 */
object Cat {
    val EN: Map<String, String> = mapOf(
        "Salé" to "Savoury", "Sucré" to "Sweet", "Tout" to "All",
        "Accompagnements" to "Sides", "Apéritif" to "Nibbles", "Bases sucrées" to "Sweet bases", "Biscuits" to "Biscuits",
        "Boissons" to "Drinks", "Bébé" to "Baby", "Confiseries" to "Sweets and spreads", "Desserts" to "Desserts",
        "Entrées" to "Starters", "Gâteaux" to "Cakes", "Pains" to "Breads", "Petit-déjeuner" to "Breakfast",
        "Plats" to "Mains", "Pâtisserie" to "Baking", "Sauces et bases" to "Sauces and basics", "Soupes" to "Soups",
        "Tartes et cakes salés" to "Savoury tarts and loaves",
        "Africain" to "African", "Allemand" to "German", "Américain" to "American", "Antillais" to "Caribbean",
        "Arabe" to "North African", "Asiatique" to "Asian", "Belge" to "Belgian", "Britannique" to "British",
        "Brésilien" to "Brazilian", "Chinois" to "Chinese", "Coréen" to "Korean", "Espagnol" to "Spanish",
        "Français" to "Classic", "Grec" to "Greek", "Hongrois" to "Hungarian", "Indien" to "Indian",
        "Indonésien" to "Indonesian", "Italien" to "Italian", "Japonais" to "Japanese", "Libanais" to "Lebanese",
        "Mexicain" to "Mexican", "Néerlandais" to "Dutch", "Oriental" to "Middle Eastern", "Philippin" to "Filipino",
        "Polonais" to "Polish", "Portugais" to "Portuguese", "Russe" to "Russian", "Scandinave" to "Scandinavian",
        "Serbe" to "Serbian", "Suisse" to "Swiss", "Thaï" to "Thai", "Turc" to "Turkish", "Vietnamien" to "Vietnamese",
    )

    /** Name to show for a classification key. */
    fun label(key: String): String = if (I18n.code == "fr") key else EN[key] ?: key
}
