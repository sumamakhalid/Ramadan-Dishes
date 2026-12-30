@extends('public.layout')

@section('title', 'Photo credits')

@section('content')
    <h1>Photo credits</h1>

    {{-- One entry per photo: dish, link to the original, photographer, licence. --}}
    <p>The photographers of our dish photos are named here. Photos are cropped to fit.</p>
    <ul>
        <li>Aloo Samosa: <a href="https://wordpress.org/photos/photo/573688d195/">photo</a> by Shitalben Parmar, WordPress Photo Directory, <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a></li>
        <li>Chicken Roll: <a href="https://wordpress.org/photos/photo/44568aea33/">photo</a> by Alina Kakshapati, WordPress Photo Directory, <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a></li>
        <li>Chicken Patties: <a href="https://commons.wikimedia.org/wiki/File:Chicken_puffs_from_Thiruvananthapuram.jpg">photo</a> by Vis M, Wikimedia Commons, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></li>
        <li>Fruit Chaat: <a href="https://commons.wikimedia.org/wiki/File:Indian_Fruit_Chaat.jpg">photo</a> by Nami Verma, Wikimedia Commons, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></li>
        <li>Vegetable Pakora: <a href="https://wordpress.org/photos/photo/9669d26499/">photo</a> by Tawhid Sadman, WordPress Photo Directory, <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a></li>
        <li>Dahi Bhalla: <a href="https://commons.wikimedia.org/wiki/File:Dahi_Vadas_(Dhai_Bhalla).JPG">photo</a> by Mdsmds0, Wikimedia Commons, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></li>
        <li>Keema Samosa: <a href="https://wordpress.org/photos/photo/40169f7076/">photo</a> by Vishnu Chandra, WordPress Photo Directory, <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a></li>
        <li>Aloo Tikki: <a href="https://commons.wikimedia.org/wiki/File:Aloo_Tikki_-_Homemade_-_Assam_-_DSC_002.jpg">photo</a> by Gitika Gayan, Wikimedia Commons, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></li>
        <li>Chicken Mayo Sandwich: <a href="https://wordpress.org/photos/photo/8766ac0f65/">photo</a> by Dilip Modhavadiya, WordPress Photo Directory, <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a></li>
        <li>Tandoori Chicken: <a href="https://wordpress.org/photos/photo/55365c64ef/">photo</a> by Raju Alam, WordPress Photo Directory, <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a></li>
        <li>Shami Kebab: <a href="https://commons.wikimedia.org/wiki/File:Shami_Kabab.JPG">photo</a> by Miansari66, Wikimedia Commons, <a href="https://creativecommons.org/publicdomain/mark/1.0/">public domain</a></li>
        <li>Chicken Kofta: <a href="https://commons.wikimedia.org/wiki/File:Tsukune_(chicken_meatballs)_(16065642291).jpg">photo</a> by Arnold Gatilao, Wikimedia Commons, <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a></li>
        <li>Chapli Kabab: <a href="https://commons.wikimedia.org/wiki/File:Peshawari_Chapli_Kabab_by_Chef_Nina.jpg">photo</a> by Sholokov, Wikimedia Commons, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></li>
        <li>Seekh Kebab: <a href="https://commons.wikimedia.org/wiki/File:Seekh_Kabab_2.JPG">photo</a> by Miansari66, Wikimedia Commons, <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a></li>
        <li>Mint Raita: <a href="https://commons.wikimedia.org/wiki/File:Mint_Raita.JPG">photo</a> by Miansari66, Wikimedia Commons, <a href="https://creativecommons.org/publicdomain/mark/1.0/">public domain</a></li>
        <li>Mango Lassi: <a href="https://wordpress.org/photos/photo/4526a2a77d/">photo</a> by bezils, WordPress Photo Directory, <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a></li>
        <li>Chicken Tikka Club Sandwich: <a href="https://commons.wikimedia.org/wiki/File:Chicken_Club_sandwich-_Egypt_02.jpg">photo</a> by Sohilaali869, Wikimedia Commons, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></li>
        <li>Desi Omelette: <a href="https://commons.wikimedia.org/wiki/File:Masala_omelette_with_bread_toasties.jpg">photo</a> by Lillottama, Wikimedia Commons, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></li>
        <li>Khagina (Egg Bhurji): <a href="https://commons.wikimedia.org/wiki/File:Indian_style_scrambled_eggs_1.JPG">photo</a> by Aditya525125, Wikimedia Commons, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></li>
        <li>Lachha Paratha: <a href="https://commons.wikimedia.org/wiki/File:Lachha-paratha.jpg">photo</a> by Sonia Goyal, Wikimedia Commons, <a href="https://creativecommons.org/licenses/by-sa/2.0/">CC BY-SA 2.0</a></li>
        <li>Mooli Paratha: <a href="https://commons.wikimedia.org/wiki/File:Mooli_Paratha_Recipe_By_Sonia_Goyal.jpg">photo</a> by Sonia Goyal Jaipur, Wikimedia Commons, <a href="https://creativecommons.org/licenses/by-sa/2.0/">CC BY-SA 2.0</a></li>
        <li>Oatmeal with Milk: <a href="https://commons.wikimedia.org/wiki/File:Banana_oatmeal_2.jpg">photo</a> by Shisma, Wikimedia Commons, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></li>
        <li>Sooji ka Halwa: <a href="https://commons.wikimedia.org/wiki/File:Suji_Halwa.JPG">photo</a> by Dharitis, Wikimedia Commons, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></li>
        <li>Beef Nihari: <a href="https://commons.wikimedia.org/wiki/File:Beef_Nihari.JPG">photo</a> by Miansari66, Wikimedia Commons, <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a></li>
        <li>Gulab Jamun: <a href="https://commons.wikimedia.org/wiki/File:Bowl_of_Gulab_Jamuns.jpg">photo</a> by Upendra Kanda, Wikimedia Commons, <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a></li>
        <li>Gajar ka Halwa: <a href="https://commons.wikimedia.org/wiki/File:Delicious_Gajar_Ka_Halwa.jpg">photo</a> by Sharvarism, Wikimedia Commons, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></li>
        <li>Meethi Seviyan: <a href="https://commons.wikimedia.org/wiki/File:Jorda_Semai.jpg">photo</a> by MD Abu Siyam, Wikimedia Commons, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></li>
        <li>Zarda: <a href="https://commons.wikimedia.org/wiki/File:Zarda_Chawal.JPG">photo</a> by Miansari66, Wikimedia Commons, <a href="https://creativecommons.org/publicdomain/mark/1.0/">public domain</a></li>
        <li>Gur Wale Chawal: <a href="https://commons.wikimedia.org/wiki/File:Gur_Walay_Chawal.JPG">photo</a> by Miansari66, Wikimedia Commons, <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a></li>
        <li>Shrikhand: <a href="https://commons.wikimedia.org/wiki/File:Shrikhand.JPG">photo</a> by Miansari66, Wikimedia Commons, <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a></li>
        <li>Sweet Lassi: <a href="https://commons.wikimedia.org/wiki/File:Lassi(sweet).JPG">photo</a> by Hartej.hundal, Wikimedia Commons, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></li>
        <li>Doodh Patti Chai: <a href="https://commons.wikimedia.org/wiki/File:A_cup_of_chai.JPG">photo</a> by Pratheepps, Wikimedia Commons, <a href="https://creativecommons.org/publicdomain/mark/1.0/">public domain</a></li>
        <li>Masala Chai: <a href="https://wordpress.org/photos/photo/2566aeb20b/">photo</a> by ritika000, WordPress Photo Directory, <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a></li>
        <li>Kashmiri Chai: <a href="https://commons.wikimedia.org/wiki/File:Kashmiri_Chai.JPG">photo</a> by Miansari66, Wikimedia Commons, <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a></li>
        <li>Aloo Anday: <a href="https://commons.wikimedia.org/wiki/File:Bread-Banana-Egg-Potato_scramble.jpg">photo</a> by Balaji Kasirajan, Wikimedia Commons, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></li>
        <li>Roti: <a href="https://commons.wikimedia.org/wiki/File:Chapati-1.jpg">photo</a> by safaritravelplus, Wikimedia Commons, <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a></li>
        <li>Keema Naan: <a href="https://commons.wikimedia.org/wiki/File:Stuffed_Tandoori_Naan.jpg">photo</a> by Lillottama, Wikimedia Commons, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></li>
        <li>Dum ka Keema: <a href="https://commons.wikimedia.org/wiki/File:Keema_Curry_and_Naan_in_Aichi_Halal_Bazaar.jpg">photo</a> by Kyu3a, Wikimedia Commons, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></li>
        <li>Chicken Pakora: <a href="https://commons.wikimedia.org/wiki/File:Chicken_Pakora_%26_sauce.jpg">photo</a> by Review Roamer, Wikimedia Commons, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></li>
        <li>Chana Chaat: <a href="https://commons.wikimedia.org/wiki/File:Chole_Chaat.jpg">photo</a> by Arzina Hossain, Wikimedia Commons, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></li>
        <li>Kala Chana Chaat: <a href="https://commons.wikimedia.org/wiki/File:Kala_chana_chat(Black_pea_Chat).jpg">photo</a> by SamunderSinghBohriya, Wikimedia Commons, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></li>
        <li>Mixed Plate Chaat: <a href="https://commons.wikimedia.org/wiki/File:Moghul_aloo_papri_chaat_(3520800408).jpg">photo</a> by Krista, Wikimedia Commons, <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a></li>
        <li>Chicken Paratha Roll: <a href="https://commons.wikimedia.org/wiki/File:Kaati_roll.jpg">photo</a> by Dhanwanthkurup, Wikimedia Commons, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></li>
        <li>Cheese Samosa: <a href="https://commons.wikimedia.org/wiki/File:Samosa_Kentang.jpg">photo</a> by Miss Izzah, Wikimedia Commons, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></li>
        <li>Gola Kabab: <a href="https://commons.wikimedia.org/wiki/File:Gola_Kabab.JPG">photo</a> by Miansari66, Wikimedia Commons, <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a></li>
        <li>Lahori Fried Fish: <a href="https://commons.wikimedia.org/wiki/File:Lahori_Fish_Fry.JPG">photo</a> by Miansari66, Wikimedia Commons, <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a></li>
        <li>Instant Jalebi: <a href="https://commons.wikimedia.org/wiki/File:Jalebi_-_Served_in_a_Plate.JPG">photo</a> by Lion.harvinder, Wikimedia Commons, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></li>
        <li>Caramel Custard: <a href="https://commons.wikimedia.org/wiki/File:Japanese_Caramel_Custard_Pudding,_Purin,_Flan.jpg">photo</a> by Clairenguyen23, Wikimedia Commons, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></li>
    </ul>

    <p class="muted"><a href="{{ route('privacy') }}">Privacy policy</a></p>
@endsection
