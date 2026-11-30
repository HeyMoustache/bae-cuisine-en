/* Bae best bae cuisine — courses, prix et régimes.
 *  - shopOf(item)          : où l'acheter (magasin, rayon) et prix moyen estimé de la quantité utilisée
 *  - recipeCost(r)         : coût estimé d'une recette
 *  - DIETS / dietOK()      : régimes (sans porc, halal, végétarien, vegan, sans gluten, sans lactose…)
 *  - planWeek()            : repas de la semaine qui partagent leurs ingrédients frais (moins de gaspillage)
 *  - shoppingList()        : liste de courses regroupée par magasin et rayon, quantités additionnées
 * Les prix sont des moyennes estimées en supermarché en France (marques distributeur), pas des prix relevés. */
(function () {
  "use strict";
  const norm = (s) => (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/[’ʼ]/g, "'");

  // ---------------------------------------------------------------- où acheter, prix moyen
  // [motif, libellé, magasin, rayon, prix €, par ("kg" | "l" | "u"), poids d'une pièce (g), placard ?]
  const SM = "Supermarket";
  const P = [
    [/^(blancs?|filets?|escalopes?) de poulet|^poulet|^chicken (breasts?|fillets?)|^chicken$|^diced chicken/, "Chicken (breast)", SM, "Meat", 12, "kg", 150],
    [/^hauts? de cuisse|^cuisses? de poulet|^chicken (thighs?|legs?|drumsticks?)/, "Chicken thighs", SM, "Meat", 7, "kg", 200],
    [/^dinde|^escalope de dinde|^turkey/, "Turkey", SM, "Meat", 11, "kg", 150],
    [/^boeuf hache|^steak hache|^viande hachee|^(beef )?mince$|^minced beef|^beef mince|^minced meat/, "Beef mince", SM, "Meat", 12, "kg", 125],
    [/^boeuf|^rumsteck|^faux-filet|^bavette|^paleron|^beef|^rump steak|^sirloin|^steak|^braising steak/, "Beef", SM, "Meat", 18, "kg", 150],
    [/^veau|^veal/, "Veal", SM, "Meat", 22, "kg", 150],
    [/^agneau|^epaule d.agneau|^gigot|^lamb|^leg of lamb|^shoulder of lamb/, "Lamb", "Butcher", "Meat", 20, "kg", 150],
    [/^porc hache|^pork mince|^minced pork/, "Pork mince", SM, "Meat", 9, "kg", 125],
    [/^porc|^echine|^filet mignon|^poitrine de porc|^pork|^pork belly|^pork shoulder|^pork tenderloin/, "Pork", SM, "Meat", 10, "kg", 150],
    [/^lardons?|^(smoked )?bacon lardons|^lardons/, "Lardons", SM, "Chilled (cooked meats)", 12, "kg", 0],
    [/^jambon|^ham|^(sliced |cooked )ham/, "Ham", SM, "Chilled (cooked meats)", 15, "kg", 40],
    [/^chorizo|^chorizo/, "Chorizo", SM, "Chilled (cooked meats)", 16, "kg", 0],
    [/^bacon|^bacon|^(smoked |unsmoked )?(streaky |back )?bacon/, "Bacon", SM, "Chilled (cooked meats)", 18, "kg", 15],
    [/^saucisses?|^merguez|^chipolatas?|^sausages?|^chipolatas?|^(pork |cumberland )sausages?/, "Sausages", SM, "Meat", 10, "kg", 60],
    [/^saumon|^paves? de saumon|^salmon|^salmon fillets?/, "Salmon", SM, "Fish counter", 25, "kg", 125],
    [/^cabillaud|^dos de cabillaud|^cod|^cod fillets?/, "Cod", SM, "Fish counter", 22, "kg", 130],
    [/^colin|^lieu|^merlu|^poisson blanc|^haddock|^pollock|^hake|^white fish/, "White fish", SM, "Fish counter", 15, "kg", 130],
    [/^crevettes?|^(king |cooked |raw )?prawns?|^shrimps?/, "Prawns", SM, "Frozen", 20, "kg", 10],
    [/^thon|^(tinned |canned )?tuna/, "Tinned tuna", SM, "Savoury groceries", 14, "kg", 0],
    [/^moules?|^mussels?/, "Mussels", SM, "Fish counter", 6, "kg", 0],
    [/^tofu|^tofu|^firm tofu|^silken tofu/, "Tofu", SM, "Chilled (plant-based)", 9, "kg", 0],
    [/^oeufs?|^jaunes? d.oeufs?|^blancs? d.oeufs?|^(large |medium |free[- ]range )?eggs?|^egg (yolks?|whites?)/, "Eggs", SM, "Dairy", .3, "u", 60],
    [/^lait de coco|^coconut milk/, "Coconut milk", SM, "World foods (Asian)", 4.5, "l", 0],
    [/^creme de coco|^coconut cream|^creamed coconut/, "Coconut cream", SM, "World foods (Asian)", 6, "l", 0],
    [/^lait|^(whole |semi-skimmed |skimmed )?milk/, "Milk", SM, "Dairy", 1.1, "l", 0],
    [/^creme|^(double |single |whipping |sour )?cream/, "Cream", SM, "Dairy", 4.5, "l", 0],
    [/^beurre de cacahuete|^peanut butter/, "Peanut butter", SM, "Baking and sweet", 9, "kg", 0],
    [/^beurre|^(unsalted |salted )?butter/, "Butter", SM, "Dairy", 10, "kg", 0],
    [/^yaourt grec|^skyr|^greek (style )?yogh?urt/, "Greek yoghurt", SM, "Dairy", 5, "kg", 0],
    [/^yaourts?|^(natural |plain )?yogh?urts?/, "Plain yoghurt", SM, "Dairy", 2.5, "kg", 125],
    [/^fromage blanc|^quark/, "Quark", SM, "Dairy", 3, "kg", 0],
    [/^fromage frais|^philadelphia|^ricotta|^cream cheese|^soft cheese/, "Soft cheese", SM, "Dairy", 9, "kg", 0],
    [/^mascarpone|^mascarpone/, "Mascarpone", SM, "Dairy", 9, "kg", 0],
    [/^parmesan|^grana|^pecorino|^parmesan/, "Parmesan", SM, "Dairy", 22, "kg", 0],
    [/^mozzarella|^mozzarella/, "Mozzarella", SM, "Dairy", 10, "kg", 125],
    [/^feta|^feta/, "Feta", SM, "Dairy", 13, "kg", 0],
    [/^emmental|^gruyere|^comte|^cheddar|^fromage rape|^cheddar|^grated cheese|^(mature |mild )cheddar/, "Grated cheese", SM, "Dairy", 12, "kg", 0],
    [/^chevre|^goats? cheese|^goat's cheese/, "Goat's cheese", SM, "Dairy", 16, "kg", 0],
    [/^paneer|^paneer/, "Paneer", "Indian grocer", "Chilled", 18, "kg", 0],
    [/^pommes? de terre|^(new |baby |baking |floury |waxy )?potato(es)?/, "Potatoes", SM, "Fruit and veg", 1.6, "kg", 150],
    [/^patates? douces?|^sweet potato(es)?/, "Sweet potato", SM, "Fruit and veg", 3, "kg", 300],
    [/^oignons? rouges?|^red onions?/, "Red onion", SM, "Fruit and veg", 2.5, "kg", 150],
    [/^oignons? nouveaux?|^ciboules?|^spring onions?|^scallions?/, "Spring onions", SM, "Fruit and veg", 1.5, "u", 20],
    [/^oignons?|^(brown |white |yellow )?onions?/, "Onions", SM, "Fruit and veg", 2, "kg", 150],
    [/^echalotes?|^(banana )?shallots?/, "Shallots", SM, "Fruit and veg", 5, "kg", 30],
    [/^ail|^gousses? d.ail|^garlic|^cloves? (of )?garlic/, "Garlic", SM, "Fruit and veg", 10, "kg", 6],
    [/^gingembre|^(fresh |root )?ginger/, "Ginger", SM, "Fruit and veg", 10, "kg", 20],
    [/^carottes?|^carrots?/, "Carrots", SM, "Fruit and veg", 1.5, "kg", 120],
    [/^courgettes?|^courgettes?|^zucchinis?/, "Courgettes", SM, "Fruit and veg", 2.8, "kg", 250],
    [/^aubergines?|^aubergines?|^eggplants?/, "Aubergines", SM, "Fruit and veg", 3.5, "kg", 300],
    [/^poivrons?|^(red |green |yellow |orange )?(bell )?peppers?$|^(red |green |yellow )peppers?/, "Peppers", SM, "Fruit and veg", 4, "kg", 180],
    [/^tomates? cerises?|^cherry tomato(es)?/, "Cherry tomatoes", SM, "Fruit and veg", 7, "kg", 15],
    [/^tomates? (concassees|pelees)|^coulis de tomate|^passata|^(chopped|tinned|canned) tomato(es)?|^passata/, "Tinned tomatoes", SM, "Savoury groceries", 2.5, "kg", 0],
    [/^concentre de tomate|^tomato (puree|paste)/, "Tomato purée", SM, "Savoury groceries", 8, "kg", 0],
    [/^tomates?|^(plum |vine )?tomato(es)?/, "Tomatoes", SM, "Fruit and veg", 3.5, "kg", 120],
    [/^champignons?|^(button |chestnut |closed cup )?mushrooms?/, "Mushrooms", SM, "Fruit and veg", 6, "kg", 20],
    [/^epinards?|^(baby )?spinach/, "Spinach", SM, "Fruit and veg", 6, "kg", 0],
    [/^poireaux?|^leeks?/, "Leeks", SM, "Fruit and veg", 3, "kg", 250],
    [/^brocolis?|^broccoli|^tenderstem/, "Broccoli", SM, "Fruit and veg", 3.5, "kg", 400],
    [/^chou-fleur|^chou fleur|^cauliflower/, "Cauliflower", SM, "Fruit and veg", 2.5, "u", 800],
    [/^chou|^(red |white |savoy )?cabbage/, "Cabbage", SM, "Fruit and veg", 2, "kg", 800],
    [/^potiron|^butternut|^potimarron|^courge|^pumpkin|^butternut|^squash/, "Squash", SM, "Fruit and veg", 2.5, "kg", 1200],
    [/^concombres?|^cucumbers?/, "Cucumber", SM, "Fruit and veg", 1, "u", 300],
    [/^salade|^laitue|^roquette|^mache|^lettuce|^salad leaves|^rocket|^mixed salad/, "Salad", SM, "Fruit and veg", 1.5, "u", 250],
    [/^celeri|^celery/, "Celery", SM, "Fruit and veg", 3, "kg", 100],
    [/^haricots verts|^green beans|^fine beans/, "Green beans", SM, "Frozen", 4, "kg", 0],
    [/^petits pois|^(frozen |garden )?peas$|^petits pois/, "Peas", SM, "Frozen", 4, "kg", 0],
    [/^mais|^sweetcorn|^corn kernels/, "Sweetcorn", SM, "Savoury groceries", 5, "kg", 0],
    [/^avocats?|^avocados?/, "Avocados", SM, "Fruit and veg", 1, "u", 200],
    [/^citrons? verts?|^limes?/, "Lime", SM, "Fruit and veg", .5, "u", 70],
    [/^citrons?|^lemons?/, "Lemon", SM, "Fruit and veg", .5, "u", 120],
    [/^oranges?|^oranges?/, "Oranges", SM, "Fruit and veg", 2.5, "kg", 200],
    [/^pommes?|^(eating |cooking |bramley )?apples?/, "Apples", SM, "Fruit and veg", 2.5, "kg", 150],
    [/^poires?|^pears?/, "Pears", SM, "Fruit and veg", 3, "kg", 170],
    [/^bananes?|^bananas?/, "Bananas", SM, "Fruit and veg", 2, "kg", 120],
    [/^fraises?|^strawberr(y|ies)/, "Strawberries", SM, "Fruit and veg", 9, "kg", 15],
    [/^framboises?|^fruits rouges|^raspberr(y|ies)|^mixed berries|^summer fruits/, "Red berries", SM, "Frozen", 10, "kg", 0],
    [/^mangues?|^mangoe?s?/, "Mango", SM, "Fruit and veg", 2, "u", 400],
    [/^ananas|^pineapple/, "Pineapple", SM, "Fruit and veg", 3, "u", 1000],
    [/^persil|^coriandre|^basilic|^menthe|^aneth|^ciboulette|^estragon|^cerfeuil|^(fresh )?(flat[- ]leaf )?parsley|^(fresh )?coriander$|^(fresh )?basil|^(fresh )?mint|^(fresh )?dill|^(fresh )?chives|^(fresh )?tarragon/, "Fresh herbs", SM, "Fruit and veg", 1.2, "u", 30],
    [/^citronnelle|^galanga|^feuilles? de citron kaffir|^kaffir|^lemon ?grass|^galangal|^kaffir lime leaves|^lime leaves/, "Lemongrass, galangal, lime leaves", "Asian grocer", "Chilled", 1.5, "u", 30],
    [/^riz basmati|^riz jasmin|^riz long|^riz$|^(basmati |jasmine |long[- ]grain |white |brown )?rice$/, "Rice", SM, "Savoury groceries", 2.5, "kg", 0],
    [/^riz rond|^riz arborio|^riz a risotto|^riz japonais|^riz gluant|^(arborio|risotto|sushi|pudding|sticky) rice/, "Short-grain / risotto rice", SM, "Savoury groceries", 3.5, "kg", 0],
    [/^pates|^spaghettis?|^tagliatelles?|^penne|^macaronis?|^fusilli|^lasagnes?|^fettuccines?|^linguines?|^farfalles?|^coquillettes|^rigatoni|^orzo|^gnocchis?|^pasta|^spaghetti|^tagliatelle|^penne|^macaroni|^fusilli|^lasagne|^linguine|^farfalle|^rigatoni|^orzo|^gnocchi/, "Pasta", SM, "Savoury groceries", 2, "kg", 0],
    [/^fecule|^maizena|^amidon|^cornflour|^cornstarch|^potato starch/, "Cornflour", SM, "Baking and sweet", 4, "kg", 0, true],
    [/^laurier|^bouquet garni|^thym|^romarin|^sauge|^bay leaves|^bouquet garni|^(dried |fresh )?thyme|^(dried |fresh )?rosemary|^(dried |fresh )?sage/, "Dried herbs", SM, "Savoury groceries", 30, "kg", 0, true],
    [/^bouillon de |^fond de |^(chicken|vegetable|beef|fish|veg) stock$|^stock$/, "Stock", SM, "Savoury groceries", .2, "u", 10, true],
    [/^chapelure|^panure|^(dried |panko )?breadcrumbs/, "Breadcrumbs", SM, "Savoury groceries", 4, "kg", 0, true],
    [/^olives?\b(?! oil)|^(black |green |kalamata )?olives?\b(?! oil)/, "Olives", SM, "Snacks and nuts", 9, "kg", 0],
    [/^capres|^capers/, "Capers", SM, "Savoury groceries", 15, "kg", 0, true],
    [/^cornichons?|^gherkins?|^cornichons/, "Gherkins", SM, "Savoury groceries", 6, "kg", 0],
    [/^raisins secs|^fruits secs|^dattes|^pruneaux|^abricots secs|^raisins|^sultanas|^dried fruit|^dates|^prunes|^dried apricots/, "Dried fruit", SM, "Baking and sweet", 10, "kg", 0],
    [/^lait concentre|^condensed milk|^evaporated milk/, "Condensed milk", SM, "Baking and sweet", 6, "kg", 0],
    [/^yaourt|^yogh?urt/, "Yoghurt", SM, "Dairy", 2.5, "kg", 125],
    [/^creme fraiche|^creme epaisse|^creme liquide|^creme fraiche|^double cream|^single cream/, "Cream", SM, "Dairy", 4.5, "l", 0],
    [/^pois casses|^lentilles corail|^split peas|^red lentils/, "Pulses", SM, "Savoury groceries", 3, "kg", 0],
    [/^radis|^radish(es)?/, "Radishes", SM, "Fruit and veg", 1.5, "u", 250],
    [/^fenouil|^fennel/, "Fennel", SM, "Fruit and veg", 3.5, "kg", 300],
    [/^navets?|^panais|^betteraves?|^celeri-rave|^turnips?|^parsnips?|^beetroots?|^celeriac/, "Root veg", SM, "Fruit and veg", 2.5, "kg", 250],
    [/^haricots? (plats|beurre)|^feves?|^edamame|^broad beans|^runner beans|^edamame/, "Fresh pulses", SM, "Frozen", 4, "kg", 0],
    [/^canard|^magret|^duck|^duck breasts?/, "Duck", SM, "Meat", 20, "kg", 300],
    [/^lapin|^rabbit/, "Rabbit", SM, "Meat", 13, "kg", 300],
    [/^calamars?|^encornets?|^saint-jacques|^noix de saint|^squid|^calamari|^scallops?/, "Seafood", SM, "Frozen", 22, "kg", 0],
    [/^truite|^sardines?|^maquereaux?|^dorade|^bar\b|^trout|^sardines?|^mackerel|^sea bream|^sea bass/, "Fish", SM, "Fish counter", 16, "kg", 150],
    [/^lait vegetal|^boisson vegetale|^creme vegetale|^creme de soja|^(oat|soy|soya|almond|plant) (drink|cream)|^soya cream/, "Plant-based", SM, "Chilled (plant-based)", 3, "l", 0],
    [/^jus de citron|^lemon juice/, "Lemon", SM, "Fruit and veg", .5, "u", 40],
    [/^graines|^sesame|^seeds|^sesame seeds|^(sunflower|pumpkin|chia|flax) seeds/, "Seeds", SM, "Savoury groceries", 10, "kg", 0, true],
    [/^cerneaux de noix|^walnut halves/, "Nuts", SM, "Snacks and nuts", 18, "kg", 0],
    [/^asperges?|^asparagus/, "Asparagus", SM, "Fruit and veg", 9, "kg", 30],
    [/^flocons d.avoine|^(porridge |rolled )?oats/, "Oats", SM, "Breakfast", 3, "kg", 0, true],
    [/^extrait de vanille|^gousses? de vanille|^arome|^vanilla extract|^vanilla (pods?|beans?)|^vanilla essence/, "Vanilla", SM, "Baking and sweet", 3, "u", 10, true],
    [/^feuilles? de gelatine|^gelatine|^gelatine( leaves)?/, "Gelatine", SM, "Baking and sweet", .25, "u", 2, true],
    [/^bicarbonate|^poudre a lever|^fixe chantilly|^poudre pour flan|^colorant|^bicarbonate of soda|^baking powder|^baking soda|^food colouring/, "Baking aids", SM, "Baking and sweet", .4, "u", 10, true],
    [/^rhum|^cognac|^calvados|^kirsch|^liqueur|^amaretto|^porto|^rum|^brandy|^cognac|^kirsch|^liqueur|^amaretto|^port$|^sherry/, "Cooking alcohol", SM, "Drinks", 18, "l", 0],
    [/^sirop d.erable|^sirop d.agave|^sirop|^maple syrup|^agave syrup|^golden syrup|^syrup/, "Syrup", SM, "Baking and sweet", 15, "l", 0, true],
    [/^babeurre|^lait ribot|^buttermilk/, "Buttermilk", SM, "Dairy", 2, "l", 0],
    [/^marjolaine|^herbes|^fines herbes|^origan frais|^marjoram|^mixed herbs|^fresh herbs|^fresh oregano/, "Fresh herbs", SM, "Fruit and veg", 1.2, "u", 30],
    [/^flocons de piment|^baies|^grains de poivre|^genievre|^batons? de cannelle|^chilli flakes|^peppercorns|^juniper|^cinnamon sticks?/, "Spices", SM, "Savoury groceries", 40, "kg", 0, true],
    [/^lard|^lard|^suet/, "Lard", SM, "Chilled (cooked meats)", 14, "kg", 0],
    [/^sauce worcestershire|^tabasco|^sriracha|^worcestershire sauce|^tabasco|^sriracha|^hot sauce/, "Sauces", SM, "Savoury groceries", 15, "l", 0, true],
    [/^cafe|^expresso|^coffee|^espresso/, "Coffee", SM, "Breakfast", 14, "kg", 0, true],
    [/^anchois|^anchov(y|ies)/, "Anchovies", SM, "Savoury groceries", 30, "kg", 0],
    [/^abricots?|^peches?|^prunes?|^cerises?|^raisins?|^apricots?|^peach(es)?|^plums?|^cherr(y|ies)|^grapes?/, "Fruit", SM, "Fruit and veg", 4, "kg", 60],
    [/^fromage|^cheese/, "Cheese", SM, "Dairy", 15, "kg", 0],
    [/^petits? pains?|^pain de mie|^brioche|^(bread )?rolls?|^sliced bread|^brioche|^buns?/, "Bread", "Bakery", "Bakery", 5, "kg", 60],
    [/^nouilles de riz|^vermicelles de riz|^rice noodles|^rice vermicelli/, "Rice noodles", SM, "World foods (Asian)", 6, "kg", 0],
    [/^nouilles|^(egg )?noodles/, "Noodles", SM, "World foods (Asian)", 6, "kg", 0],
    [/^semoule|^couscous|^couscous|^semolina/, "Couscous", SM, "Savoury groceries", 2, "kg", 0],
    [/^boulgour|^quinoa|^bulgh?ur( wheat)?|^quinoa/, "Bulgur / quinoa", SM, "Savoury groceries", 5, "kg", 0],
    [/^lentilles|^(green |brown |puy )?lentils/, "Lentils", SM, "Savoury groceries", 3, "kg", 0],
    [/^pois chiches|^chickpeas/, "Chickpeas", SM, "Savoury groceries", 3, "kg", 0],
    [/^haricots (rouges|blancs|noirs)|^(kidney|cannellini|black|butter|haricot|borlotti) beans/, "Beans, dried or tinned", SM, "Savoury groceries", 3, "kg", 0],
    [/^farine|^(plain |self[- ]raising |strong |wholemeal )?(white )?(bread )?flour/, "Flour", SM, "Baking and sweet", 1, "kg", 0, true],
    [/^sucre glace|^icing sugar/, "Icing sugar", SM, "Baking and sweet", 2.5, "kg", 0, true],
    [/^sucre|^cassonade|^vergeoise|^(caster |granulated |light |dark )?(brown |muscovado |demerara )?sugar/, "Sugar", SM, "Baking and sweet", 1.3, "kg", 0, true],
    [/^miel|^honey/, "Honey", SM, "Baking and sweet", 12, "kg", 0, true],
    [/^chocolat|^(dark |milk |white )?chocolate/, "Chocolate", SM, "Baking and sweet", 12, "kg", 0],
    [/^cacao|^cocoa/, "Cocoa", SM, "Baking and sweet", 12, "kg", 0, true],
    [/^levure|^(dried |fast[- ]action |fresh )?yeast/, "Yeast", SM, "Baking and sweet", .4, "u", 10, true],
    [/^amandes?|^noisettes?|^noix|^pistaches?|^pignons?|^cacahuetes?|^(ground )?almonds?|^hazelnuts?|^walnuts?|^pistachios?|^pine nuts|^peanuts?|^cashews?|^pecans?/, "Nuts", SM, "Snacks and nuts", 18, "kg", 0],
    [/^pain|^baguette|^bread|^baguette|^loaf|^sourdough/, "Bread", "Bakery", "Bakery", 4, "kg", 250],
    [/^pate (feuilletee|brisee|sablee)|^(ready[- ]rolled )?(puff|shortcrust|filo|sweet shortcrust) pastry/, "Pastry", SM, "Chilled", 1.6, "u", 230],
    [/^huile d.olive|^(extra virgin )?olive oil/, "Olive oil", SM, "Savoury groceries", 10, "l", 0, true],
    [/^huile|^(vegetable |sunflower |rapeseed |sesame |groundnut )?oil/, "Oil", SM, "Savoury groceries", 3, "l", 0, true],
    [/^vinaigre|^(white wine |red wine |cider |balsamic |rice |malt |sherry )?vinegar/, "Vinegar", SM, "Savoury groceries", 3, "l", 0, true],
    [/^sauce soja|^tamari|^(light |dark )?soy sauce|^tamari/, "Soy sauce", SM, "World foods (Asian)", 8, "l", 0, true],
    [/^sauce (poisson|huitre|hoisin)|^nuoc|^(fish|oyster|hoisin) sauce/, "Fish / oyster sauce", SM, "World foods (Asian)", 10, "l", 0, true],
    [/^pate de curry|^gochujang|^doubanjiang|^miso|^mirin|^kimchi|^(red |green |yellow |thai )*curry paste|^gochujang|^miso|^mirin|^kimchi/, "Asian condiment", "Asian grocer", "Condiments", 15, "kg", 0, true],
    [/^lait de soja|^lait d.avoine|^lait d.amande|^(soy|soya|oat|almond) milk/, "Plant milk", SM, "Chilled (plant-based)", 2, "l", 0],
    [/^vin|^(red |white |dry white |rose )?wine/, "Wine", SM, "Drinks", 7, "l", 0],
    [/^bouillon|^cubes? de bouillon|^cube|^(chicken |vegetable |beef |fish |veg )?stock cubes?|^stock pots?|^bouillon/, "Stock cube", SM, "Savoury groceries", .2, "u", 10, true],
    [/^moutarde|^(dijon |wholegrain |english )?mustard/, "Mustard", SM, "Savoury groceries", 4, "kg", 0, true],
    [/^ketchup|^mayonnaise|^ketchup|^mayonnaise|^mayo/, "Sauces", SM, "Savoury groceries", 5, "kg", 0, true],
    [/^tahini|^puree de sesame|^tahini|^tahina/, "Tahini", "Middle Eastern grocer", "Groceries", 14, "kg", 0, true],
    [/^harissa|^ras el hanout|^frik|^melasse de grenade|^harissa|^ras el hanout|^pomegranate molasses|^za'?atar|^sumac/, "Middle Eastern spices and condiments", "Middle Eastern grocer", "Spices", 20, "kg", 0, true],
    [/^sel|^poivre|^paprika|^cumin|^curry|^curcuma|^cannelle|^muscade|^origan|^herbes de provence|^thym|^laurier|^piment|^garam|^epices?|^gingembre moulu|^coriandre moulue|^safran|^cardamome|^clous? de girofle|^anis|^vanille|^sucre vanille|^carvi|^salt|^(black |white )?pepper$|^(ground )?black pepper|^paprika|^(ground )?cumin|^curry powder|^(ground )?turmeric|^(ground )?cinnamon|^(ground )?nutmeg|^(dried )?oregano|^herbes de provence|^chilli powder|^cayenne|^garam masala|^spices?|^ground ginger|^ground coriander|^saffron|^cardamom|^cloves$|^star anise|^mixed spice|^vanilla sugar|^caraway/, "Spices", SM, "Savoury groceries", 40, "kg", 0, true],
    [/^eau|^water/, "Water", "Tap", "", 0, "l", 0, true],
  ];
  // unités → grammes / millilitres / pièces
  const UNITS = [
    [/^kg$/, "g", 1000], [/^g$|^gr$|^grammes?$/, "g", 1], [/^mg$/, "g", .001],
    [/^l$|^litres?$/, "ml", 1000], [/^dl$/, "ml", 100], [/^cl$/, "ml", 10], [/^ml$/, "ml", 1],
    [/^c\. ?a ?s\.?|^c\.s\.?$|^cs$|^cuil(?:leres?)?\.? a soupe|^c\. a soupe/, "g", 15], [/^c\. ?a ?c\.?|^c\.c\.?$|^cc$|^cuil(?:leres?)?\.? a cafe|^c\. a cafe/, "g", 5],
    [/^pincees?$/, "g", .5], [/^gousses?$/, "g", 6], [/^sachets?$/, "g", 10], [/^boites?$/, "g", 400], [/^tranches?$/, "g", 30],
    [/^poignees?$/, "g", 25], [/^morceaux?$/, "g", 20], [/^batons?$/, "g", 3], [/^brins?$/, "g", 2], [/^tiges?$/, "g", 15], [/^feuilles?$/, "g", 2],
    [/^verres?$/, "ml", 200], [/^bottes?$/, "u", 1], [/^pieces?$|^portions?$|^cm$|^$/, "u", 1],
    [/^tbsps?$|^tablespoons?$/, "g", 15], [/^tsps?$|^teaspoons?$/, "g", 5], [/^pinch(es)?$/, "g", .5], [/^cloves?$/, "g", 6], [/^(tins?|cans?)$/, "g", 400],
    [/^slices?$/, "g", 30], [/^handfuls?$/, "g", 25], [/^sticks?$/, "g", 3], [/^sprigs?$/, "g", 2], [/^stalks?$/, "g", 15], [/^leaves$|^leaf$/, "g", 2],
    [/^glass(es)?$/, "ml", 200], [/^bunch(es)?$/, "u", 1], [/^pots?$|^jars?$/, "u", 1], [/^cups?$/, "ml", 240],
  ];
  // chez Lidl l'unité est souvent dans le nom : « brins de coriandre », « feuilles de laurier », « filets de poulet »
  const PREFIX = /^(brins?|feuilles?|gousses?|tranches?|pincees?|boites?|sachets?|bottes?|morceaux?|poignees?|tiges?|branches?|bouquets?|tablettes?|carres?|cubes?|pots?|briques?|verres?|filets?|pavés?|paves?|zestes?|jus|sprigs?|leaves|cloves?|slices?|pinch(?:es)?|tins?|cans?|sachets?|bunch(?:es)?|pieces?|handfuls?|stalks?|sticks?|knobs?|cubes?|pots?|jars?|glass(?:es)?|fillets?|zest|juice) (de |d'|d’|of )/;
  function split(it) {
    const n = norm(it.name).trim(), m = PREFIX.exec(n);
    if (!m) return { name: n, unit: it.unit };
    const u = m[1], rest = n.slice(m[0].length);
    // « filets / pavés de poulet » : ce sont des pièces de viande, pas une unité de mesure
    return { name: rest, unit: it.unit || (/^(filets?|paves?|pavés?|jus|zestes?)$/.test(u) ? "" : u) };
  }
  function qtyOf(it) {
    const q = String(it.qty || "").replace(",", ".").trim();
    let n = 0;
    const fr = /^(\d+)\/(\d+)$/.exec(q), rg = /^([\d.]+)\s*(?:-|a|à)\s*([\d.]+)$/.exec(q);
    if (fr) n = +fr[1] / +fr[2]; else if (rg) n = +rg[2]; else n = parseFloat(q) || 0;
    if (!n) return null;
    const u = norm(it.unit).trim();
    for (const [re, kind, f] of UNITS) if (re.test(u)) return { kind, n: n * f };
    return { kind: "u", n };
  }
  function entryOf(name) {
    const n = norm(name).replace(/^(de |d'|du |des |la |le |les |of |the )/, "").trim();
    for (const e of P) if (e[0].test(n)) return e;
    return null;
  }
  // quantité ramenée à l'unité de prix (grammes, millilitres ou pièces)
  function toBase(q, e) {
    if (!q) return null;
    if (e && e[5] === "u") return { kind: "u", n: q.kind === "u" ? q.n : e[6] ? q.n / e[6] : q.n };
    if (e && e[5] === "l" && q.kind === "g") return { kind: "ml", n: q.n };   // liquide pesé : 1 g ≈ 1 ml, fusionné avec les ml
    if (q.kind === "u") return e && e[6] ? { kind: e[5] === "l" ? "ml" : "g", n: q.n * e[6] } : q;
    return q;
  }
  function costOf(b, e) {
    if (!b || !e) return 0;
    if (e[5] === "u") return b.kind === "u" ? b.n * e[4] : 0;
    if (b.kind === "u") return 0;
    return b.n / 1000 * e[4];
  }
  function shopOf(it) {
    const sp = split(it), e = entryOf(sp.name);
    if (!e) return null;
    const b = toBase(qtyOf({ qty: it.qty, unit: sp.unit }), e);
    return { label: e[1], store: e[2], aisle: e[3], euros: costOf(b, e), pantry: !!e[7] };
  }
  // kcal « par portion » donné pour la recette entière (bocal de pâte à tartiner, pain, pâte, sauce de base…) : valeur peu fiable
  const BATCH_PLAT = /^(sauces et bases|bases sucrees|pains|confiseries)$/;
  function isBatchKcal(r) {
    const k = +r.kcal || (r.nutrition && +r.nutrition.kcal) || 0, s = +r.servings || 1;
    return k > 1500 || (k > 1000 && s <= 2) || (k > 700 && s <= 3 && BATCH_PLAT.test(norm(r.plat || "")));
  }
  const kcalOf = (r) => (r.kcal > 0 && !isBatchKcal(r)) ? r.kcal : 0;   // 0 = inconnu (filtres et planning l'ignorent)
  const euro = (x) => x >= 10 ? "€" + Math.round(x) : "€" + x.toFixed(2);
  function recipeCost(r) {
    let t = 0, known = 0, all = 0;
    for (const g of r.ingredients || []) for (const it of g.items) { all++; const s = shopOf(it); if (s) { known++; t += s.euros; } }
    return { euros: t, coverage: all ? known / all : 0 };
  }

  // ---------------------------------------------------------------- régimes
  // les mots composés trompeurs sont retirés avant le test (« lait de coco » n'est pas du lait)
  // (« beurre de cacahuète » garde « cacahuete » : c'est de l'arachide ; « caviar d'aubergine » n'est pas du poisson)
  const clean = (kw) => kw.replace(/coconut milk|coconut cream|creamed coconut|cream of tartar|(soya?|oat|almond|rice|plant|coconut|cashew|hazelnut) milk|peanut butter|nutmeg|butter beans?|(cider|wine|sherry|rice) vinegar|vegan (mayonnaise|butter|cheese)|rice noodles|rice vermicelli|glass noodles|gluten[- ]free (flour|pasta|bread|breadcrumbs|noodles|oats|soy sauce|biscuits)|rice flour|cornflour|corn flour|buckwheat flour|chickpea flour|gram flour|aubergine caviar|lait de coco|creme de coco|lait (de soja|d.avoine|d.amande|vegetal)|beurre de cacahuete|noix de coco|noix de muscade|noix de cajou|caviar d.aubergines?|caviar de (tomates?|lentilles|courgettes?|poivrons?|legumes|betteraves?)|mayonnaises? vegan\w*|vinaigre de (cidre|xeres)/g,
    (m) => m.startsWith("peanut butter") ? " cacahuete peanut " : /^(almond|cashew|hazelnut) milk/.test(m) ? " " + m.split(" ")[0] + " " : /^soya? milk/.test(m) ? " soja " : m.startsWith("oat milk") ? " avoine " : / vinegar$/.test(m) ? " vinaigre " : m.startsWith("noix de cajou") ? "cajou" : m.startsWith("beurre de cacahuete") ? " cacahuete " : m.startsWith("caviar") ? " aubergine " : m.startsWith("vinaigre") ? " vinaigre " : " ");
  const PORC = /porc|lardon|jambon|chorizo|bacon|saucisse|echine|pancetta|guanciale|\blard\b|rillette|saucisson|chipolata|knack|coppa|gelatine|saindoux|cervelas|salami|andouill|boudin|mortadelle|\bspeck\b|pepperoni|pork|bacon|\bhams?\b|prosciutto|chorizo|sausage|salami|pepperoni|gelatine?\b|\blard\b|gammon|chipolata|mortadella|guanciale|black pudding|crackling|parma ham|serrano|frankfurter|hot dogs?/;
  const ALCOOL = /\bvin\b|biere|rhum|cognac|whisky|liqueur|porto|calvados|kirsch|amaretto|marsala|vodka|\bsake\b|mirin|\bcidre\b|champagne|prosecco|vermouth|pastis|cointreau|grand marnier|armagnac|creme de cassis|limoncello|tequila|\bgin\b|madere|\bxeres\b|sherry|triple sec|\bwines?\b|\bbeers?\b|\bales?\b|\bstout\b|lager|\brum\b|brandy|whiskey|liqueur|\bport\b|kirsch|marsala|vodka|mirin|\bciders?\b|champagne|prosecco|vermouth|cointreau|grand marnier|armagnac|cassis|limoncello|tequila|madeira|sherry|baileys|bourbon/;
  const VIANDE = /poulet|volaille|boeuf|veau|porc|agneau|mouton|dinde|canard|lapin|jambon|lardon|chorizo|bacon|saucisse|merguez|steak|viande|gelatine|\blard\b|saindoux|cervelas|salami|andouill|boudin|mortadelle|\bspeck\b|pepperoni|pancetta|coppa|guanciale|rillette|saucisson|chipolata|knack|magret|foie gras|caille|pintade|chevreuil|\bcerf\b|sanglier|gibier|\boie\b|\brognons?\b|kebab|bresaola|echine|chicken|poultry|beef|veal|pork|\blamb\b|mutton|turkey|\bducks?\b|rabbit|\bhams?\b|bacon|chorizo|sausage|steak|\bmeat|\bmince\b|gelatine?\b|\blard\b|salami|pepperoni|pancetta|prosciutto|guanciale|venison|goose|quail|pheasant|partridge|guinea fowl|\bkidneys?\b|\bliver\b|kebab|bresaola|gammon|black pudding|suet|oxtail|meatballs?|burgers?/;
  const POISSON = /poisson|saumon|thon|cabillaud|colin|lieu|merlu|dorade|truite|sardine|maquereau|anchois|crevette|moule|calamar|saint-jacques|fruits de mer|sauce poisson|nuoc|surimi|gambas|langoustine|homard|crabe|ecrevisse|huitre|palourde|seiche|poulpe|encornet|\bbar\b|\blottes?\b|rouget|hareng|haddock|eglefin|fletan|turbot|pangasius|tilapia|tarama|dashi|bonite|caviar|oeufs de (lump|saumon|truite)|bisque|\bbrochets?\b|sandre|espadon|bulot|oursin|katsuobushi|petoncle|coquillage|crustace|st-jacques|saint jacques|st jacques|praire|bigorneau|supion|chipiron|tourteau|araignee de mer|rollmops|lompe|anguille|eperlan|sebaste|roussette|clams?\b|\bsoles?\b|\braies?\b|\bperches?\b|limande|carrelet|grenadier|\bmulets?\b|\bomble|\bfish|salmon|tuna|\bcod\b|haddock|pollock|\bhake\b|bream|trout|sardines?|mackerel|anchov|prawns?|shrimps?|mussels?|squid|calamari|scallops?|seafood|langoustines?|lobster|\bcrabs?\b|crabmeat|crayfish|oysters?|\bclams?\b|cuttlefish|octopus|sea bass|monkfish|mullet|herring|halibut|plaice|\bsoles?\b|taramasalata|bonito|\broe\b|\bpike\b|swordfish|whelks?|cockles?|kippers?|whitebait|\beels?\b|\bskate\b|\bperch\b|worcestershire/;
  const LAIT = /\blait\b|creme|beurre|fromage|yaourt|mascarpone|parmesan|mozzarella|emmental|gruyere|comte|feta|ricotta|chevre|cheddar|paneer|ghee|lactose|burrata|gorgonzola|roquefort|camembert|\bbrie\b|reblochon|raclette|tomme|pecorino|grana padano|skyr|petits?[- ]suisses?|kefir|chantilly|bechamel|gouda|\bedam\b|boursin|halloumi|mimolette|cantal|lactoserum|\bmilk|buttermilk|cream|\bbutter\b|cheese|yogh?o?urt|lactose|stilton|quark|custard|creme fraiche|\bwhey\b|ice cream/;
  const GLUTEN = /farine|pates|spaghetti|tagliatelle|penne|macaroni|lasagne|nouilles(?! de (riz|patate|konjac|soja))|pain|baguette|semoule|couscous|boulgour|chapelure|biscuit|\bble\b|orge|seigle|epeautre|sauce soja|pate (feuilletee|brisee|sablee|a pizza|filo|brick)|\bfilo\b|\bbrick\b|cannelloni|ravioli|tortellini|fideo|vermicelles(?! (de riz|de soja|de marrons?|chocolat|de chocolat|en chocolat|au chocolat|en sucre))|brioche|gnocchi|croutons|avoine|panko|\budon\b|ramen|seitan|biscotte|speculoos|crackers|blinis|biere|\bmalt|wraps?\b|tortillas? de ble|vermicelles de ble|cookies|gaufrette|flour|pasta|noodles|\bbread|semolina|bulgh?ur|breadcrumbs|biscuits?|wheat|barley|\brye\b|spelt|soy sauce|soya sauce|pastry|phyllo|vermicelli|croutons|\boats?\b|oatmeal|porridge|crackers|\bbeers?\b|\bwraps?\b|flour tortillas?|cookies|digestives?|sponge fingers|ladyfingers|dough|crumpets|pitta|\bpita\b|naan|chapatis?|\bstout\b|\bales?\b|cous cous/;
  const DIETS = [
    { id: "sansporc", label: "Pork-free", test: (k) => !PORC.test(k) },
    { id: "halal", label: "Halal (no pork or alcohol)", test: (k) => !PORC.test(k) && !ALCOOL.test(k), note: "Buy halal meat from a halal butcher." },
    { id: "vege", label: "Vegetarian", test: (k) => !VIANDE.test(k) && !POISSON.test(k) },
    { id: "vegan", label: "Vegan", test: (k, r) => (r.tagsN || []).includes("vegan") || (!VIANDE.test(k) && !POISSON.test(k) && !LAIT.test(k) && !/oeuf|miel|\beggs?\b|honey/.test(k)) },
    { id: "sansgluten", label: "Gluten-free", test: (k, r) => (r.tagsN || []).includes("sans gluten") || !GLUTEN.test(k) },
    { id: "sanslactose", label: "Lactose-free", test: (k) => !LAIT.test(k) },
    { id: "sansalcool", label: "Alcohol-free", test: (k) => !ALCOOL.test(k) },
    { id: "sanspoisson", label: "No fish or seafood", test: (k) => !POISSON.test(k) },
    { id: "sanscoque", label: "Tree-nut-free", test: (k) => !/amande|noisette|\bnoix\b|cajou|pistache|pecan|pignon|pralin|macadamia|nougat|frangipane|massepain|gianduja|pate a tartiner (au chocolat|aux noisettes|chocolat)|nutella|amaretti|fruits a coque|almond|hazelnut|walnut|cashew|pistachio|pine nuts?|praline|marzipan|brazil nuts?|\bnuts?\b|chocolate spread/.test(k) },
    { id: "sansarachide", label: "Peanut-free", test: (k) => !/arachide|cacahuete|satay|\bsate\b|peanut|groundnut|monkey nuts?/.test(k) },
    { id: "sansoeuf", label: "Egg-free", test: (k) => !/oeuf|mayonnaise|meringue|aioli|genoise|biscuits? a la cuillere|boudoirs?|(pates|tagliatelles|lasagnes) fraiches|brioche|\beggs?\b|egg yolks?|egg whites?|sponge fingers|ladyfingers|fresh pasta|hollandaise|bearnaise|custard/.test(k) },
    // les 4 derniers allergènes majeurs de l'UE (avec gluten, lait, œuf, poisson, fruits à coque, arachide, alcool déjà couverts)
    { id: "sanssesame", label: "Sesame-free", test: (k) => !/sesame|tahin|tahini|houmous|hummus|halva|gomasio|za'?atar|furikake|tahina/.test(k) },
    { id: "sanssoja", label: "Soy-free", test: (k) => !/\bsoja\b|\bsoya\b|tofu|tempeh|edamame|miso|tamari|teriyaki|sauce hoisin|hoisin|natto|shoyu|yuba|\bsoy\b|soy sauce/.test(k) },
    { id: "sansceleri", label: "Celery-free", test: (k) => !/celeri|celery|sel de celeri|bouquet garni|celeriac/.test(k) },
    { id: "sansmoutarde", label: "Mustard-free", test: (k) => !/moutarde|mustard|graines de moutarde|vinaigrette|sauce (gribiche|remoulade|dijonnaise)|remoulade|garam masala|panch phoron|ras el hanout|curry en poudre|curry powder|piccalilli/.test(k) },
  ];
  function dietOK(r, ids) {
    if (!ids || !ids.length) return true;
    const k = clean(" " + (r.kw || "") + " ");
    return ids.every((id) => { const d = DIETS.find((x) => x.id === id); return !d || d.test(k, r); });
  }
  // ingrédients d'une fiche qui posent problème pour les régimes choisis
  function dietIssues(r, ids) {
    const out = [];
    if (!ids || !ids.length) return out;
    for (const g of r.ingredients || []) for (const it of g.items) {
      const k = clean(" " + norm(it.name) + " ");
      const bad = ids.map((id) => DIETS.find((x) => x.id === id)).filter((d) => d && !d.test(k, {}));
      if (bad.length) out.push({ item: it, diets: bad.map((d) => d.label) });
    }
    return out;
  }

  // ---------------------------------------------------------------- repas de la semaine
  const FRESH = /creme|lait|yaourt|fromage|feta|mozzarella|ricotta|persil|coriandre|basilic|ciboulette|menthe|aneth|courgette|poivron|epinard|champignon|tomate|carotte|poireau|brocoli|chou|aubergine|salade|concombre|citron|gingembre|celeri|avocat|poulet|boeuf|porc|agneau|dinde|saumon|cabillaud|crevette|lardon|jambon|tofu|patate|potiron|butternut|cream|milk|yogh?urt|cheese|parsley|coriander|basil|chives|mint|dill|courgette|pepper|spinach|mushroom|tomato|carrot|leek|broccoli|cabbage|aubergine|lettuce|salad|cucumber|lemon|lime|ginger|celery|avocado|chicken|beef|pork|lamb|turkey|salmon|cod|prawn|bacon|ham|tofu|potato|pumpkin|squash/;
  const PROT = [["poulet", /poulet|volaille|dinde|chicken|turkey/], ["bœuf", /boeuf|veau|steak|beef|veal/], ["porc", /porc|lardon|jambon|chorizo|saucisse|pork|bacon|\bham\b|sausage/], ["agneau", /agneau|mouton|merguez|lamb|mutton/], ["poisson", /saumon|thon|cabillaud|colin|poisson|crevette|lieu|merlu|moule|salmon|tuna|\bcod\b|haddock|fish|prawn|mussel/]];
  const protOf = (r) => { for (const [n, re] of PROT) if (re.test(r.kw)) return n; return "végé"; };
  const tokens = (r) => new Set(r.kw.split(/[^a-z]+/).filter((w) => w.length > 3 && FRESH.test(w)));
  // ---------------------------------------------------------------- saisons (fruits et légumes en France, mois 1 à 12)
  const R = (a, b) => { const out = []; for (let m = a; ; m = m % 12 + 1) { out.push(m); if (m === b) break; } return out; };
  const SEASON = [
    ["tomate", R(6, 9)], ["courgette", R(6, 9)], ["aubergine", R(7, 9)], ["poivron", R(7, 9)], ["concombre", R(5, 9)], ["haricots verts", R(6, 9)],
    ["fraise", R(4, 7)], ["framboise", R(6, 9)], ["cerise", R(5, 7)], ["abricot", R(6, 8)], ["peche", R(6, 9)], ["melon", R(6, 9)], ["pasteque", R(7, 8)],
    ["prune", R(7, 9)], ["figue", R(8, 10)], ["raisin", R(8, 10)], ["mais", R(7, 9)], ["petits pois", R(5, 7)], ["asperge", R(3, 6)], ["radis", R(3, 6)],
    ["artichaut", R(5, 9)], ["feve", R(5, 7)], ["epinard", R(9, 5)], ["pomme", R(9, 4)], ["poire", R(9, 2)], ["potiron", R(9, 2)], ["courge", R(9, 2)],
    ["butternut", R(9, 2)], ["potimarron", R(9, 2)], ["poireau", R(9, 4)], ["chou", R(9, 3)], ["chou-fleur", R(10, 4)], ["brocoli", R(6, 11)],
    ["betterave", R(6, 3)], ["navet", R(10, 3)], ["panais", R(10, 3)], ["celeri", R(9, 3)], ["endive", R(10, 4)], ["mache", R(10, 3)],
    ["clementine", R(11, 2)], ["mandarine", R(11, 2)], ["orange", R(12, 4)], ["kiwi", R(11, 4)], ["rhubarbe", R(4, 6)], ["fenouil", R(6, 11)],
    ["topinambour", R(10, 3)], ["chataigne", R(10, 12)], ["coing", R(9, 11)], ["myrtille", R(7, 9)], ["groseille", R(6, 8)], ["citrouille", R(9, 12)],
    // English names (UK seasons are close to France)
    ["tomato", R(6, 9)], ["zucchini", R(6, 9)], ["eggplant", R(7, 9)], ["cucumber", R(5, 9)], ["green bean", R(6, 9)], ["strawberr", R(4, 7)], ["raspberr", R(6, 9)],
    ["cherr", R(5, 7)], ["apricot", R(6, 8)], ["peach", R(6, 9)], ["watermelon", R(7, 8)], ["plum", R(7, 9)], ["fig", R(8, 10)], ["sweetcorn", R(7, 9)], ["peas", R(5, 7)],
    ["asparagus", R(3, 6)], ["radish", R(3, 6)], ["artichoke", R(5, 9)], ["broad bean", R(5, 7)], ["spinach", R(9, 5)], ["apple", R(9, 4)], ["pear", R(9, 2)],
    ["pumpkin", R(9, 2)], ["squash", R(9, 2)], ["leek", R(9, 4)], ["cabbage", R(9, 3)], ["cauliflower", R(10, 4)], ["broccoli", R(6, 11)], ["beetroot", R(6, 3)],
    ["turnip", R(10, 3)], ["parsnip", R(10, 3)], ["celeriac", R(9, 3)], ["chicory", R(10, 4)], ["mandarin", R(11, 2)], ["rhubarb", R(4, 6)], ["fennel", R(6, 11)],
    ["jerusalem artichoke", R(10, 3)], ["chestnut", R(10, 12)], ["quince", R(9, 11)], ["blueberr", R(7, 9)], ["redcurrant", R(6, 8)],
  ];
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  // { in: produits de saison utilisés, out: produits hors saison } d'après la liste des ingrédients
  // mémorisé par recette (même mois, même texte) : appelé des milliers de fois par rendu (étagère, tri, filtres)
  const SEASON_MEMO = new WeakMap();
  function seasonOf(r, month) {
    const m = month || new Date().getMonth() + 1, c = SEASON_MEMO.get(r);
    if (c && c.m === m && c.kw === r.kw) return c.v;
    const v = seasonCalc(r, m);
    SEASON_MEMO.set(r, { m, kw: r.kw, v });
    return v;
  }
  function seasonCalc(r, m) {
    const k = " " + (r.kw || "").replace(/tomates? cerises?|cherry tomato(es)?/g, "tomate") + " ";   // tomates cerises ≠ cerises
    const inS = [], outS = [];
    for (const [p, months] of SEASON) if (k.includes(" " + p) && !(p === "pomme" && /pommes? de terre/.test(k))) (months.includes(m) ? inS : outS).push(p);
    return { in: inS, out: outS, ok: inS.length > 0 && outS.length === 0 };
  }
  const seasonalNow = (month) => SEASON.filter(([, ms]) => ms.includes(month || new Date().getMonth() + 1)).map(([p]) => p);

  const MAIN = /poulet|boeuf|porc|agneau|veau|dinde|canard|saumon|cabillaud|thon|poisson|crevette|colin|tofu|lentille|pois chiche|haricot|pates|spaghetti|tagliatelle|riz|pomme de terre|quinoa|semoule|boulgour|nouille|gnocchi|lasagne|oeuf|chicken|beef|pork|lamb|veal|turkey|duck|salmon|cod|tuna|fish|prawn|lentil|chickpea|bean|pasta|spaghetti|\brice\b|potato|couscous|noodle|eggs?\b/;
  function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1103515245 + 12345) >>> 0) / 4294967296); }

  // ---------------------------------------------------------------- thèmes de la semaine
  // Un thème oriente le choix des plats : s'il y en a plusieurs, la semaine les alterne (un soir chacun, à tour de rôle).
  const CUIS = (...c) => (r) => c.includes(r.cuisine);
  const THEMES = [
    { id: "france", label: "Classic home cooking", test: CUIS("Français", "Britannique") },
    { id: "medit", label: "Italy and the Mediterranean", test: CUIS("Italien", "Espagnol", "Grec") },
    { id: "asie", label: "Asia", test: CUIS("Indien", "Thaï", "Japonais", "Chinois", "Vietnamien", "Asiatique", "Coréen") },
    { id: "orient", label: "Middle East and North Africa", test: CUIS("Arabe", "Oriental", "Libanais", "Turc", "Africain") },
    { id: "ameriques", label: "The Americas", test: CUIS("Américain", "Mexicain") },
    { id: "reconfort", label: "Comfort food (stews, bakes)", test: (r) => /mijot|gratin|ragout|tajine|curry|chili|blanquette|bourguignon|pot au feu|lasagne|hachis|cassoulet|daube|navarin|couscous|risotto|pasulj|goulash|chorba|harira|stew|casserole|bake|pie|hotpot|shepherd|cottage/.test(r.tN + " " + (r.keywords || "")) },
    { id: "famille", label: "Kids love it", test: (r) => /pates|spaghetti|lasagne|hachis|gratin|pizza|burger|croque|mac|bolognaise|puree|quiche|nugget|poulet|riz cantonais|crepe|pasta|bolognese|chicken|fried rice|pancake|fish fingers|sausage|meatballs/.test(r.tN) },
    { id: "vege", label: "Vegetarian", test: (r) => dietOK(r, ["vege"]) },
    { id: "poisson", label: "Fish", test: (r) => protOf(r) === "poisson" },
    { id: "leger", label: "Light (under 500 kcal)", test: (r) => kcalOf(r) > 0 && kcalOf(r) <= 500 },
  ];
  const themeOf = (id) => THEMES.find((t) => t.id === id);
  function planWeek(recipes, o) {
    const n = o.n || 5, rand = rng(o.seed || Date.now());
    const pool = recipes.filter((r) => r.theme === "Salé" && /Plats|Soupes/.test(r.plat || "") && r.image && r.stops <= (o.maxStops || 5) &&
      (!o.maxMin || (r.minutes > 0 && r.minutes <= o.maxMin)) && !(o.exclude || []).includes(r.id) &&
      // un vrai repas : pas une fiche technique (« Cuisson des œufs durs », « Bouillon de… ») à 1 ou 2 ingrédients
      !/^(cuisson|faire|preparer|bouillon|fond|sauce|pate|base)\b/.test(r.tN) && (r.keywords || "").split(" ").filter((w) => w.length > 2).length >= 5 &&
      // un repas du soir qui nourrit : protéine ou féculent, pas un apéritif ni une entrée froide
      MAIN.test(r.kw) && !/craquelin|mousse|bagna|verrine|toast|tartinade|\bdip\b|chips|cracker|amuse|aperitif|smoothie|glace|sorbet|oeufs? (poches|durs|mollets|brouilles)/.test(r.tN));
    if (!pool.length) return { recipes: [], shared: [] };
    const chosen = (o.locked || []).map((id) => recipes.find((r) => r.id === id)).filter(Boolean);
    const have = new Map();   // ingrédient frais -> nombre de repas qui l'utilisent
    const add = (r) => { for (const t of tokens(r)) have.set(t, (have.get(t) || 0) + 1); };
    chosen.forEach(add);
    if (!chosen.length) { const firstPool = (o.themes || []).length ? pool.filter((r) => { const t = themeOf(o.themes[0]); return !t || t.test(r); }) : pool;
      const src = firstPool.length ? firstPool : pool; const first = src[Math.floor(rand() * src.length)]; chosen.push(first); add(first); }
    // thèmes : chaque soir est attribué à un thème, à tour de rôle ; un plat hors thème passe très loin derrière
    const th = (o.themes || []).map(themeOf).filter(Boolean);
    const fits = (r, i) => !th.length || th[i % th.length].test(r);
    while (chosen.length < n) {
      let best = null, bestS = -1e9;
      const slot = chosen.length;
      for (const r of pool) {
        if (chosen.includes(r)) continue;
        const tk = tokens(r); let shared = 0, fresh = 0;
        for (const t of tk) { fresh++; if (have.has(t)) shared++; }
        const p = protOf(r), sameP = chosen.filter((c) => protOf(c) === p).length, sameC = chosen.filter((c) => c.cuisine === r.cuisine).length;
        // partage des produits frais (moins de gaspillage) − nouveaux produits frais à acheter − répétition
        // un soir de semaine : les plats de plus d'une heure passent derrière (sauf si on a choisi « peu importe » ET rien d'autre)
        const long = r.minutes > 90 ? 6 : r.minutes > 60 ? 3 : 0;
        // saison et objectif nutrition (quand les calories sont connues)
        const se = seasonOf(r), seasonPts = se.ok ? 2 : se.out.length ? -2 : 0;
        if (o.kcalMax && kcalOf(r) && kcalOf(r) > o.kcalMax * 1.15) continue;
        const kcalPts = o.kcalMax ? (kcalOf(r) ? 1.5 : -1) : 0;
        const s = shared * 3 - (fresh - shared) * .8 - Math.max(0, sameP - 1) * 6 - Math.max(0, sameC - 2) * 3 - long + seasonPts + kcalPts + (r.stops <= 2 ? 1 : 0) + (r.favorite ? 2 : 0) + rand() * 2.5 + (th.length ? (fits(r, slot) ? 8 : th.some((t) => t.test(r)) ? 2 : -30) : 0);
        if (s > bestS) { bestS = s; best = r; }
      }
      if (!best) break;
      chosen.push(best); add(best);
    }
    const shared = [...have.entries()].filter(([, c]) => c > 1).map(([t]) => t);
    return { recipes: chosen, shared };
  }


  // ---------------------------------------------------------------- entrées et desserts de la semaine
  // kind : "entree" (entrées, soupes) ou "dessert" (desserts, gâteaux). Variés, de saison si possible, qui reprennent
  // des produits frais déjà achetés pour les plats ; un thème choisi est préféré (sans l'imposer : peu d'entrées par cuisine).
  function pickCourses(recipes, kind, n, o) {
    o = o || {};
    const rand = rng((o.seed || Date.now()) + (kind === "dessert" ? 7 : 3));
    const re = kind === "dessert" ? /^(Desserts|Gâteaux)$/ : /^(Entrées|Soupes)$/;
    const pool = recipes.filter((r) => re.test(r.plat || "") && (kind === "dessert" ? r.theme === "Sucré" : r.theme === "Salé") && r.image && r.stops <= 5 &&
      !(o.exclude || []).includes(r.id) && !/^(cuisson|faire|preparer|bouillon|fond|base)\b/.test(r.tN));
    if (!pool.length) return [];
    const have = new Set(); (o.mains || []).forEach((r) => tokens(r).forEach((t) => have.add(t)));
    const th = (o.themes || []).map(themeOf).filter(Boolean);
    const chosen = (o.keep || []).map((id) => recipes.find((r) => r.id === id)).filter(Boolean).slice(0, n);
    while (chosen.length < n) {
      let best = null, bestS = -1e9;
      for (const r of pool) {
        if (chosen.includes(r)) continue;
        let shared = 0; tokens(r).forEach((t) => { if (have.has(t)) shared++; });
        const se = seasonOf(r), sameC = chosen.filter((c) => c.cuisine === r.cuisine).length;
        const s = shared * 2 + (se.ok ? 2 : se.out.length ? -2 : 0) - sameC * 1.5 - (r.minutes > 60 ? 3 : 0) + (th.some((t) => t.test(r)) ? 3 : 0) + (r.favorite ? 2 : 0) + rand() * 3;
        if (s > bestS) { bestS = s; best = r; }
      }
      if (!best) break;
      chosen.push(best); tokens(best).forEach((t) => have.add(t));
    }
    return chosen;
  }

  // ---------------------------------------------------------------- liste de courses
  // fulls : fiches complètes ; people : nombre de personnes à servir
  function shoppingList(fulls, people) {
    const lines = new Map();
    for (const r of fulls) {
      const f = people && r.servings ? people / r.servings : 1;
      for (const g of r.ingredients || []) for (const it of g.items) {
        // ustensiles et accessoires : pas dans la liste de courses
        if (/plat a gratin|steamtop|soudeuse|sachet pour cuisson|bocaux|^moule|papier|film|glacons|^en plus|pour le moule|^eau$|^eau froide|^eau chaude|^eau tiede|baking dish|baking paper|cling film|ice cubes|^water$|^cold water|^hot water|^warm water|^boiling water|^lukewarm water/.test(norm(it.name))) continue;
        const sp = split(it), e = entryOf(sp.name);
        const key = e ? e[1] : sp.name.replace(/\s*\(.*\)|,.*$/, "").trim().replace(/(\w{3,})[sx]$/, "$1");
        const b = toBase(qtyOf({ qty: it.qty, unit: sp.unit }), e);
        const L = lines.get(key) || { label: e ? e[1] : it.name, store: e ? e[2] : "Supermarket", aisle: e ? e[3] : "Other", pantry: e ? !!e[7] : false, g: 0, ml: 0, u: 0, euros: 0, recipes: new Set(), entry: e };
        if (b) { L[b.kind === "g" ? "g" : b.kind === "ml" ? "ml" : "u"] += b.n * f; L.euros += costOf(b, e) * f; }
        L.recipes.add(r.title);
        lines.set(key, L);
      }
    }
    const qtyTxt = (L) => {
      const parts = [];
      if (L.g) parts.push(L.g >= 1000 ? String(Math.round(L.g / 100) / 10) + " kg" : Math.ceil(L.g / 10) * 10 + " g");
      if (L.ml) parts.push(L.ml >= 1000 ? String(Math.round(L.ml / 100) / 10) + " l" : Math.ceil(L.ml / 10) * 10 + " ml");
      if (L.u) parts.push(Math.ceil(L.u - .05) + (L.entry && L.entry[5] === "u" ? "" : " piece" + (Math.ceil(L.u) > 1 ? "s" : "")));
      return parts.join(" + ");
    };
    const all = [...lines.values()].map((L) => Object.assign(L, { qty: qtyTxt(L), recipes: [...L.recipes] }));
    const groups = new Map();
    for (const L of all) { const k = L.pantry ? "Cupboard (check before buying)" : L.store + (L.aisle ? " · " + L.aisle : ""); (groups.get(k) || groups.set(k, []).get(k)).push(L); }
    const order = (k) => k.startsWith("Cupboard") ? 9 : k.startsWith("Supermarket") ? 0 : 1;
    const sorted = [...groups.entries()].sort((a, b) => order(a[0]) - order(b[0]) || a[0].localeCompare(b[0], "en"));
    const total = all.filter((L) => !L.pantry).reduce((s, L) => s + L.euros, 0);
    return { groups: sorted.map(([k, ls]) => ({ title: k, lines: ls.sort((a, b) => a.label.localeCompare(b.label, "en")) })), total };
  }

  window.Courses = { kcalOf, isBatchKcal, shopOf, recipeCost, euro, DIETS, dietOK, dietIssues, planWeek, pickCourses, THEMES, shoppingList, protOf, seasonOf, seasonalNow, MONTHS };
})();
