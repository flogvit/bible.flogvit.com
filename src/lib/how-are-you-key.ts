// The content of «How are you?» is one document per language in db_meta (#523):
// read whole or not at all, and never by a query.
export const howAreYouKey = (language: string) => `how_are_you/${language}`;
