// Normalises Persian/Arabic letter variants, half-spaces, diacritics and digits for matching
export const norm=s=>String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g,'').replace(/ي|ى/g,'ی').replace(/ك/g,'ک').replace(/[\u200c\u200f\u200e\-_]/g,'').replace(/\s+/g,' ').trim();
export const matches=(hay,q)=>{const h=norm(hay);return norm(q).split(' ').every(w=>h.includes(w))};
