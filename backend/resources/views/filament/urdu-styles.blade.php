{{-- Nastaliq font for Urdu inputs and table cells in the admin panel. --}}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400;600&display=swap" rel="stylesheet">
<style>
    .urdu,
    input.urdu,
    textarea.urdu {
        font-family: 'Noto Nastaliq Urdu', serif;
        direction: rtl;
        text-align: right;
    }
    /* Nastaliq glyphs are tall: give single-line inputs room above and below. */
    input.urdu { line-height: 1.9; padding-block: 0.45rem 0.15rem; }
    textarea.urdu { line-height: 2.3; }
    .urdu-cell { font-family: 'Noto Nastaliq Urdu', serif; line-height: 2; direction: rtl; }
</style>
