<?php

/*
 * Recipes for Ramadan Dishes. Every recipe needs its own source credit, and starts as a
 * draft until someone has checked it in the admin panel.
 *
 * [
 *     'slug' => '', 'name_en' => '', 'name_ur' => '', 'description_en' => '', 'description_ur' => '',
 *     'categories' => ['snacks'],
 *     'is_sehri' => false, 'is_iftar' => true, 'iftar_type' => 'snack',
 *     'prep_time' => 0, 'cook_time' => 0, 'servings' => 0,
 *     'difficulty' => 'easy', 'spice_level' => 1, 'is_vegetarian' => false,
 *     'foods' => [], 'source_name' => '', 'source_url' => '', 'draft' => true,
 *     // [ingredient slug, quantity in English, optional?, quantity in Urdu]
 *     'ingredients' => [['potato', '4 medium', false, '4 درمیانے']],
 *     // [English, Urdu]
 *     'steps' => [['Boil the potatoes.', 'آلو ابال لیں۔']],
 * ]
 */
return [
    // The source gives no times or servings; these are estimates.
    [
        'slug' => 'aloo-samosa', 'name_en' => 'Aloo Samosa', 'name_ur' => 'آلو سموسہ',
        'description_en' => 'Crisp homemade pastry with a spicy, lemony potato filling.',
        'description_ur' => 'گھر کی بنی خستہ پٹی میں مصالحے دار، ہلکی کھٹی آلو کی بھرائی۔',
        'categories' => ['snacks'],
        'is_sehri' => false, 'is_iftar' => true, 'iftar_type' => 'snack',
        'prep_time' => 100, 'cook_time' => 35, 'servings' => 6,
        'difficulty' => 'medium', 'spice_level' => 2, 'is_vegetarian' => true,
        'foods' => [], 'source_name' => 'Shireen Anwar, Masala TV', 'source_url' => 'https://www.masala.tv/?p=9170', 'draft' => true,
        'ingredients' => [
            ['all-purpose-flour', '3 heaped cups', false, '3 بھرے ہوئے کپ'],
            ['ghee', '5 tbsp', false, '5 کھانے کے چمچ'],
            ['carom-seeds', '1/2 tsp', false, '1/2 چائے کا چمچ'],
            ['salt', '1 tsp for the dough, 1/2 tsp for the filling', false, 'آٹے میں 1، بھرائی میں 1/2 چائے کا چمچ'],
            ['water', 'as needed', false, 'حسبِ ضرورت'],
            ['potato', '3, boiled', false, '3 عدد، ابلے ہوئے'],
            ['onion', '2 tbsp, chopped', false, '2 کھانے کے چمچ، کٹی ہوئی'],
            ['green-chili', '2, finely chopped', false, '2 عدد، باریک کٹی ہوئی'],
            ['ginger', '1/2 tsp, chopped', false, '1/2 چائے کا چمچ، کٹی ہوئی'],
            ['lemon', '2 tbsp juice', false, '2 کھانے کے چمچ رس'],
            ['cumin', '1 tsp, roasted and crushed', false, '1 چائے کا چمچ، بھنا اور کٹا ہوا'],
            ['coriander-seeds', '1 tsp, roasted and crushed', false, '1 چائے کا چمچ، بھنا اور کٹا ہوا'],
            ['fennel-seeds', '1/2 tsp, roasted and ground', false, '1/2 چائے کا چمچ، بھنی اور پسی ہوئی'],
            ['chaat-masala', '1 tsp', false, '1 چائے کا چمچ'],
            ['red-chili-powder', '1 tsp, crushed', false, '1 چائے کا چمچ، کٹی ہوئی'],
            ['turmeric', '1/4 tsp', false, '1/4 چائے کا چمچ'],
            ['oil', '2 tbsp, plus more for deep frying', false, '2 کھانے کے چمچ، اور تلنے کے لیے'],
        ],
        'steps' => [
            ['Rub the ghee, carom seeds and 1 tsp of salt into the flour. Add water little by little and knead a firm dough. Cover it and leave it for 1 hour.', 'میدے میں گھی، اجوائن اور 1 چائے کا چمچ نمک اچھی طرح ملائیں۔ تھوڑا تھوڑا پانی ڈال کر سخت آٹا گوندھیں۔ ڈھک کر 1 گھنٹہ رکھ دیں۔'],
            ['Peel the boiled potatoes and mash them roughly, so some small pieces stay.', 'ابلے آلو چھیل کر موٹا موٹا میش کریں، تاکہ کچھ چھوٹے ٹکڑے رہ جائیں۔'],
            ['Heat 2 tbsp of oil and cook the onion until soft and clear. Add the ginger, green chilies, all the spices and 1/2 tsp of salt, and stir for a few seconds.', '2 کھانے کے چمچ تیل گرم کر کے پیاز نرم اور شفاف ہونے تک پکائیں۔ ادرک، ہری مرچ، تمام مصالحے اور 1/2 چائے کا چمچ نمک ڈال کر چند سیکنڈ چمچ چلائیں۔'],
            ['Mix in the lemon juice and the potatoes. Take the pan off the heat and let the filling cool completely.', 'لیموں کا رس اور آلو ملا دیں۔ چولہے سے اتار کر بھرائی کو بالکل ٹھنڈا ہونے دیں۔'],
            ['Divide the dough into balls. Roll each one into a thin circle the size of a saucer and cut it in half.', 'آٹے کے پیڑے بنائیں۔ ہر پیڑے کو پرچ کے برابر پتلا گول بیل کر درمیان سے آدھا کاٹ لیں۔'],
            ['Wet the straight edge of a half circle, bring the two corners together into a cone and press the seam shut. Fill the cone, wet the open edge and pinch it closed well.', 'آدھے گول ٹکڑے کے سیدھے کنارے پر پانی لگائیں، دونوں کونے ملا کر کون بنائیں اور جوڑ دبا دیں۔ کون میں بھرائی بھریں، کھلے کنارے پر پانی لگا کر اچھی طرح بند کریں۔'],
            ['Fry the samosas a few at a time in moderately warm oil over low heat, turning them, until golden and crisp all over. Drain and serve hot.', 'درمیانے گرم تیل میں ہلکی آنچ پر چند چند سموسے پلٹتے ہوئے تلیں، یہاں تک کہ ہر طرف سے سنہری اور خستہ ہو جائیں۔ تیل نچوڑ کر گرم گرم پیش کریں۔'],
        ],
    ],
    [
        'slug' => 'chicken-roll', 'name_en' => 'Chicken Roll', 'name_ur' => 'چکن رول',
        'description_en' => 'Crispy fried rolls filled with chicken, cabbage and carrot.',
        'description_ur' => 'چکن، بند گوبھی اور گاجر سے بھرے کرکرے تلے ہوئے رول۔',
        'categories' => ['snacks'],
        'is_sehri' => false, 'is_iftar' => true, 'iftar_type' => 'snack',
        'prep_time' => 35, 'cook_time' => 25, 'servings' => 6,
        'difficulty' => 'easy', 'spice_level' => 2, 'is_vegetarian' => false,
        'foods' => [], 'source_name' => 'Zubaida Tariq, Masala TV', 'source_url' => 'https://masala.tv/?p=6042', 'draft' => true,
        'ingredients' => [
            ['spring-roll-sheets', '12', false, '12 عدد'],
            ['chicken', '2 boneless breast fillets', false, '2 عدد بغیر ہڈی سینے کے ٹکڑے'],
            ['ginger', '1/2 tsp paste', false, '1/2 چائے کا چمچ پیسٹ'],
            ['garlic', '1/2 tsp paste', false, '1/2 چائے کا چمچ پیسٹ'],
            ['cabbage', '1 small, chopped', false, '1 چھوٹی، کٹی ہوئی'],
            ['carrot', '2, grated', false, '2 عدد، کدوکش کی ہوئی'],
            ['capsicum', '1, chopped', false, '1 عدد، کٹی ہوئی'],
            ['soy-sauce', '1 tbsp', false, '1 کھانے کا چمچ'],
            ['vinegar', '1 tbsp', false, '1 کھانے کا چمچ'],
            ['sugar', '1 tsp', false, '1 چائے کا چمچ'],
            ['black-pepper', '1 tsp, crushed', false, '1 چائے کا چمچ، کٹی ہوئی'],
            ['red-chili-powder', '1 tbsp, crushed', false, '1 کھانے کا چمچ، کٹی ہوئی'],
            ['salt', 'to taste', false, 'حسبِ ذائقہ'],
            ['egg', '2 whites', false, '2 عدد کی سفیدی'],
            ['oil', '2 tbsp, plus more for deep frying', false, '2 کھانے کے چمچ، اور تلنے کے لیے'],
        ],
        'steps' => [
            ['Put the chicken in a pan with the ginger, garlic and some salt. Cover and cook it on low heat in its own juice until no pink is left inside and the pan is dry. Cut or shred it into small pieces.', 'چکن کو ادرک، لہسن اور تھوڑے نمک کے ساتھ پتیلی میں ڈالیں۔ ڈھک کر ہلکی آنچ پر اس کے اپنے پانی میں پکائیں، یہاں تک کہ اندر سے گلابی نہ رہے اور پانی خشک ہو جائے۔ پھر چھوٹے ٹکڑے یا ریشے کر لیں۔'],
            ['Heat 2 tbsp of oil in a karahi. Stir-fry the chicken, cabbage, carrot and capsicum on high heat for a few minutes, so the vegetables stay a little crunchy.', 'کڑاہی میں 2 کھانے کے چمچ تیل گرم کریں۔ چکن، بند گوبھی، گاجر اور شملہ مرچ کو تیز آنچ پر چند منٹ بھونیں، تاکہ سبزیاں تھوڑی کرکری رہیں۔'],
            ['Add the soy sauce, vinegar, sugar, black pepper and crushed red chili. Mix, taste for salt and let the filling cool completely.', 'سویا ساس، سرکہ، چینی، کالی مرچ اور کٹی لال مرچ ڈال کر ملائیں۔ نمک چکھیں اور بھرائی کو بالکل ٹھنڈا ہونے دیں۔'],
            ['Put some filling near one corner of a sheet. Fold the corner over it, fold in both sides, roll it up tightly and seal the end with egg white.', 'پٹی کے ایک کونے کے قریب تھوڑی بھرائی رکھیں۔ کونا اوپر موڑیں، دونوں طرف کے کنارے اندر کریں، کس کر رول کریں اور آخر میں انڈے کی سفیدی سے چپکا دیں۔'],
            ['Deep-fry a few rolls at a time in hot oil until golden brown. Drain them and serve hot with ketchup.', 'گرم تیل میں چند چند رول سنہری ہونے تک تلیں۔ تیل نچوڑ کر کیچپ کے ساتھ گرم گرم پیش کریں۔'],
        ],
    ],
];
