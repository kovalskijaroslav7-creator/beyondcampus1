import type {Listing} from "./catalogue";

/**
 * Small deterministic query bridge, not AI translation. Known common Ukrainian
 * and Russian terms expand into English catalogue vocabulary and categories.
 * Does NOT change citizenship, eligibility or source metadata.
 */
const aliases:{roots:string[];terms:string[];categories?:number[]}[]=[
 {roots:["стипенд","scholarship"],terms:["scholarship","grant","master"],categories:[1,3]},
 {roots:["грант","grant"],terms:["grant","funded"],categories:[1,7]},
 {roots:["магістр","магистр","master"],terms:["master","postgraduate"],categories:[3]},
 {roots:["ерaзм","еразм","эразм","erasmus"],terms:["erasmus"],categories:[2,3,9]},
 {roots:["обмін","обмен","exchange"],terms:["exchange","erasmus"],categories:[2,9]},
 {roots:["стажуван","стажировк","intern"],terms:["intern","trainee"],categories:[5]},
 {roots:["робот","работ","ваканс","job","remote"],terms:["jobs","remote","paid"],categories:[4,5]},
 {roots:["волонтер","волонтёр","volunteer"],terms:["volunteer","solidarity"],categories:[6]},
 {roots:["конференц","conference"],terms:["conference","seminar"],categories:[9]},
 {roots:["курси","курс","курсы","course"],terms:["course","certification"],categories:[10]},
 {roots:["навчан","учеб","study"],terms:["study","master","course"],categories:[3,10]},
 {roots:["україн","украин"],terms:["ukraine"]},
 {roots:["польщ","польш"],terms:["poland"]},
 {roots:["німеч","герман"],terms:["germany"]},
 {roots:["ірланд","ирланд"],terms:["ireland"]},
 {roots:["чехі","чехи"],terms:["czech"]},
 {roots:["грузі","грузи"],terms:["georgia"]},
 {roots:["молдов"],terms:["moldova"]},
 {roots:["казах"],terms:["kazakhstan"]},
];
export function localizedQueryMatch(o:Listing,raw:string,haystack:string):boolean{
 const word=raw.toLocaleLowerCase("en").trim();
 if(!word)return true;
 if(haystack.includes(word))return true;
 const alias=aliases.find(group=>group.roots.some(root=>word.startsWith(root)));
 return !!alias && (alias.terms.some(t=>haystack.includes(t))||!!alias.categories?.includes(o.category));
}
