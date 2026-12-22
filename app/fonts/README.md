DM Sans and Fraunces (variable, latin and latin-ext subsets), as served by Google Fonts.
They are stored here so builds do not depend on reaching Google Fonts.

Both are licensed under the SIL Open Font License 1.1: https://openfontlicense.org

- DM Sans: https://github.com/googlefonts/dm-fonts
- Fraunces: https://github.com/undercasetype/Fraunces

`og/` holds fixed-weight TTF copies of the same files (latin and latin-ext joined, 500 and 700), because
the link-preview image renderer (`next/og`) cannot read WOFF2. They were made with fontTools.
