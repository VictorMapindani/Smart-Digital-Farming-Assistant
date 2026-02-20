export const POTATO_VARIETIES = [
    'BP1',
    'Diamond',
    'Mont Claire',
    'Burbank',
    'Russet',
    'Red Pontiac',
    'Desiree',
    'Kennebec',
    'Marabel',
    'Katahdin',
];

// Stage-specific advisories can be customized per variety in future
export const VARIETY_SPECIFIC_ADVISORIES: {
    [variety: string]: { [variety: string]: string[] };
} = {
    // Currently using default advisories for all varieties
    // This allows for future variety-specific recommendations
};
